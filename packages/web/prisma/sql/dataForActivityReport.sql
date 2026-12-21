-- @param {DateTime} $1:startDate The start of the activity period (month)
-- @param {DateTime} $2:endDate The end of the activity period (month)
WITH
  allshifts AS (
    SELECT count(*) AS "allShiftsCount"
    FROM "Shift" AS s
    JOIN "ShiftReport" AS sr ON s.id = sr."shiftId" -- filters out shifts without report
    WHERE s."plannedDate"::date BETWEEN $1::date AND $2::date
  ),
  counts AS (
    SELECT
      e."nameIC" AS "nameIC",
      ec."newRole" AS rank,
      COUNT(s.id)::integer AS "possibleShifts",
      COUNT(s.id) FILTER (
        WHERE sc."clockedIn" IS NOT NULL
      )::integer AS "attendedShifts",
      COUNT(s.id) FILTER (
        WHERE sc."clockedIn" IS NULL AND sc.absence = TRUE
      )::integer AS "reportedAbsence",
      COUNT(s.id) FILTER (
        WHERE sc."clockedIn" IS NULL AND sc.absence = FALSE
      )::integer AS "unreportedAbsence",
      loas."shiftsDuringLoa"::int
    FROM "Employee" AS e
    JOIN "ShiftEmployeeLog" AS sc ON e.id = sc."employeeId"
    JOIN "Shift" AS s ON s.id = sc."shiftId"
    JOIN "ShiftReport" AS sr ON sr."shiftId" = s.id -- filters out shifts without report
    CROSS JOIN LATERAL (
      SELECT count(DISTINCT s.id) AS "shiftsDuringLoa"
      FROM "Shift" AS s
      JOIN "LOA" AS loa
        ON s."plannedDate"::date BETWEEN loa."startDate"::date AND loa."endDate"::date
      JOIN "ShiftReport" AS sr
        ON s.id = sr."shiftId" -- filters out shifts without report
        AND s."plannedDate"::date BETWEEN $1::date AND $2::date
      WHERE loa."employeeId" = e.id
    ) AS loas
    JOIN (
      -- joining latest employee change for the employee's rank
      SELECT DISTINCT ON ("employeeId")
        "newRole",
        "employeeId"
      FROM "EmployeeChange"
      ORDER BY "employeeId", "createdAt" DESC, id DESC
    ) AS ec
      ON ec."employeeId" = e.id
    WHERE
      e.system = FALSE
      AND NOT EXISTS (
        -- checks if there is not a loa at the time of the shift
        SELECT 1
        FROM "LOA" AS loa
        WHERE
          loa."employeeId" = sc."employeeId"
          AND s."plannedDate"::date BETWEEN loa."startDate"::date AND loa."endDate"::date
      )
      AND s."plannedDate"::date BETWEEN $1::date AND $2::date
    GROUP BY e."nameIC", ec."newRole", loas."shiftsDuringLoa"
    ORDER BY e."nameIC" ASC
  )
SELECT
  c.*,
  "reportedAbsence" + "unreportedAbsence" AS "totalAbsence",
  (
    "allShiftsCount" - "possibleShifts" - "shiftsDuringLoa"
  )::int AS "shiftsBeforeJoined",
  ROUND(
    COALESCE("attendedShifts"::numeric / NULLIF("possibleShifts", 0), 0),
    2
  )::float AS "attendanceRatio"
FROM counts AS c
CROSS JOIN allshifts;
