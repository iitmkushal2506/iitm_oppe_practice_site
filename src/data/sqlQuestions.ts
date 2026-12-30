import type { Question } from '../types';

export const SQL_QUESTIONS: Question[] = [
  // ---- PDF Practice Set (Q1-Q30) ----
  {
    id: 'sql-01',
    code: 'SQL-01',
    title: 'Single-Character Author First Names',
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['LIKE', 'Filtering'],
    source: 'PDF Practice Set',
    prompt: "Find the first names and last names of authors having the author's first name as a single character.",
    relevantTables: ['book_authors'],
    expectedColumnsHint: ['author_fname', 'author_lname'],
    referenceSolution: `SELECT author_fname, author_lname
FROM book_authors
WHERE author_fname LIKE '_';`,
    hint: "In SQL LIKE patterns, '_' matches exactly one character.",
  },
  {
    id: 'sql-02',
    code: 'SQL-02',
    title: 'Books Not Published in 2015 or 2017',
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['EXCEPT', 'NOT IN'],
    source: 'PDF Practice Set',
    prompt: "Find the titles and publishers of all books, except the ones published in year '2015' or '2017'.",
    relevantTables: ['book_catalogue'],
    expectedColumnsHint: ['title', 'publisher'],
    referenceSolution: `SELECT title, publisher
FROM book_catalogue
EXCEPT
SELECT title, publisher
FROM book_catalogue
WHERE year IN (2015, 2017);`,
    solutionNote: "You can also solve this with `WHERE year NOT IN (2015, 2017)`. The PDF solution uses `EXCEPT`.",
    hint: 'Use `EXCEPT` or `year NOT IN (2015, 2017)`.',
  },
  {
    id: 'sql-03',
    code: 'SQL-03',
    title: 'Students Born in May 2002 or May 2003',
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['BETWEEN', 'UNION', 'Date'],
    source: 'PDF Practice Set',
    prompt: 'Find the first names and last names of the students whose birthday is in May 2002 or in May 2003.',
    relevantTables: ['students'],
    expectedColumnsHint: ['student_fname', 'student_lname'],
    referenceSolution: `SELECT student_fname, student_lname
FROM students
WHERE dob BETWEEN '2003-05-01' AND '2003-05-31'
UNION
SELECT student_fname, student_lname
FROM students
WHERE dob BETWEEN '2002-05-01' AND '2002-05-31';`,
    solutionNote: "Note: The original PDF used `'05-30'`, but May has 31 days — `'05-31'` covers the entire month accurately.",
    hint: 'Use `BETWEEN` for both May 2002 and May 2003 date ranges with `OR` or `UNION`.',
  },
  {
    id: 'sql-04',
    code: 'SQL-04',
    title: 'Total UG Members Count',
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['COUNT', 'Alias'],
    source: 'PDF Practice Set',
    prompt: "Find out the total number of members in the 'UG' category with column alias `total_member`.",
    relevantTables: ['members'],
    expectedColumnsHint: ['total_member'],
    strictColumnNames: false,
    referenceSolution: `SELECT COUNT(member_type) AS total_member
FROM members
WHERE member_type = 'UG';`,
    hint: 'Filter `member_type = \'UG\'` and alias the count with `AS total_member`.',
  },
  {
    id: 'sql-05',
    code: 'SQL-05',
    title: 'Female Students Per Department',
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['GROUP BY', 'COUNT'],
    source: 'PDF Practice Set',
    prompt: 'Find out the number of female students in each department. Display `department_code` and the count of female students.',
    relevantTables: ['students'],
    expectedColumnsHint: ['department_code', 'no_of_females'],
    referenceSolution: `SELECT department_code, COUNT(gender) AS no_of_females
FROM students
WHERE gender = 'F'
GROUP BY department_code;`,
    hint: "Filter `gender = 'F'`, then `GROUP BY department_code`.",
  },
  {
    id: 'sql-06',
    code: 'SQL-06',
    title: 'Managers Joined in 2019 and 2020',
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['BETWEEN', 'Date'],
    source: 'PDF Practice Set',
    prompt: 'Find the names and date-of-births of those managers who have joined in years 2019 and 2020.',
    relevantTables: ['managers'],
    expectedColumnsHint: ['name', 'dob'],
    referenceSolution: `SELECT name, dob
FROM managers
WHERE since BETWEEN '2019-01-01' AND '2020-12-31';`,
    hint: "Check the `since` column with `BETWEEN '2019-01-01' AND '2020-12-31'`.",
  },
  {
    id: 'sql-07',
    code: 'SQL-07',
    title: "Teams Whose Last Word Starts with 'S'",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['LIKE', 'Pattern Matching'],
    source: 'PDF Practice Set',
    prompt: "Find the names of all those teams where the last name (word after a space) of the team starts with the letter 'S'. Use the `name` attribute of the `teams` table.",
    relevantTables: ['teams'],
    expectedColumnsHint: ['name'],
    referenceSolution: `SELECT name
FROM teams
WHERE name LIKE '_% S%';`,
    solutionNote: "Note: The PDF snippet wrote `SELECT *`, while the prompt asks for the names of the teams (`SELECT name`).",
    hint: "Look for a space followed by 'S' using `LIKE '_% S%'`.",
  },
  {
    id: 'sql-08',
    code: 'SQL-08',
    title: 'Instructors Sorted by Department & Salary',
    type: 'sql',
    database: 'universitydb',
    difficulty: 'Easy',
    tags: ['ORDER BY'],
    source: 'PDF Practice Set',
    prompt: 'Print the `name`, `dept_name`, and `salary` of instructors, where the department name is sorted in descending order and within each department, instructors are sorted in ascending order of salary.',
    relevantTables: ['instructor'],
    orderMatters: true,
    expectedColumnsHint: ['name', 'dept_name', 'salary'],
    referenceSolution: `SELECT name, dept_name, salary
FROM instructor
ORDER BY dept_name DESC, salary ASC;`,
    hint: 'Use `ORDER BY dept_name DESC, salary ASC`.',
  },
  {
    id: 'sql-09',
    code: 'SQL-09',
    title: "Players Starting with 'S' Not Ending with 'n'",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['LIKE', 'EXCEPT'],
    source: 'PDF Practice Set',
    prompt: "Write a SQL statement to find the names of players that start with 'S' but do not end with 'n'.",
    relevantTables: ['players'],
    expectedColumnsHint: ['name'],
    referenceSolution: `SELECT name
FROM players
WHERE name LIKE 'S%'
EXCEPT
SELECT name
FROM players
WHERE name LIKE '%n';`,
    hint: "Combine `LIKE 'S%'` and `NOT LIKE '%n'`, or use `EXCEPT`.",
  },
  {
    id: 'sql-10',
    code: 'SQL-10',
    title: "Total Players in Team 'T0001'",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['COUNT', 'GROUP BY', 'HAVING'],
    source: 'PDF Practice Set',
    prompt: "Find out the total number of players who are playing for the team ID 'T0001'.",
    relevantTables: ['players'],
    expectedColumnsHint: ['count'],
    referenceSolution: `SELECT COUNT(player_id)
FROM players
GROUP BY team_id
HAVING team_id = 'T0001';`,
    hint: "You can use `WHERE team_id = 'T0001'` or `GROUP BY team_id HAVING team_id = 'T0001'`.",
  },
  {
    id: 'sql-11',
    code: 'SQL-11',
    title: 'Natural Join: Students & Departments',
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['NATURAL JOIN'],
    source: 'PDF Practice Set',
    prompt: 'Write a query to obtain the natural join between the tables `students` and `departments`.',
    relevantTables: ['students', 'departments'],
    referenceSolution: `SELECT *
FROM students NATURAL JOIN departments;`,
    hint: 'PostgreSQL supports `NATURAL JOIN` directly on matching column `department_code`.',
  },
  {
    id: 'sql-12',
    code: 'SQL-12',
    title: 'Accounting Instructors Paid More Than Some Psychology Instructor',
    type: 'sql',
    database: 'universitydb',
    difficulty: 'Medium',
    tags: ['Subquery', 'ANY'],
    source: 'PDF Practice Set',
    prompt: 'Find details (`*`) of those instructors of the `Accounting` department who have more salary than at least one instructor of the `Psychology` department.',
    relevantTables: ['instructor'],
    referenceSolution: `SELECT *
FROM instructor
WHERE dept_name = 'Accounting'
  AND salary > ANY (
      SELECT salary
      FROM instructor
      WHERE dept_name = 'Psychology'
  );`,
    hint: 'Use `salary > ANY (SELECT salary FROM instructor WHERE dept_name = \'Psychology\')`.',
  },
  {
    id: 'sql-13',
    code: 'SQL-13',
    title: "Manager DOB for Shlok's Team",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['Subquery', 'IN'],
    source: 'PDF Practice Set',
    prompt: "Write a SQL statement to find out the manager's date of birth (`dob`) of the team for which `'Shlok'` plays.",
    relevantTables: ['managers', 'players'],
    expectedColumnsHint: ['dob'],
    referenceSolution: `SELECT dob
FROM managers
WHERE team_id IN (
    SELECT team_id
    FROM players
    WHERE name = 'Shlok'
);`,
    hint: "Find Shlok's `team_id` in `players`, then look up `dob` in `managers`.",
  },
  {
    id: 'sql-14',
    code: 'SQL-14',
    title: 'Matches Played at Emirates Stadium',
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['Subquery', 'ANY'],
    source: 'PDF Practice Set',
    prompt: "Write a SQL statement to find out the match numbers (`match_num`) played in the playground `'Emirates Stadium'`.",
    relevantTables: ['matches', 'teams'],
    expectedColumnsHint: ['match_num'],
    referenceSolution: `SELECT match_num
FROM matches
WHERE host_team_id = ANY (
    SELECT team_id
    FROM teams
    WHERE playground = 'Emirates Stadium'
);`,
    hint: "Match `host_team_id` to the `team_id` whose `playground` is `'Emirates Stadium'`.",
  },
  {
    id: 'sql-15',
    code: 'SQL-15',
    title: "Players of Team 'Rainbow'",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['JOIN'],
    source: 'PDF Practice Set',
    prompt: "Find the `name`, `player_id`, `dob`, and `city` of all players who play for team `'Rainbow'`.",
    relevantTables: ['players', 'teams'],
    expectedColumnsHint: ['name', 'player_id', 'dob', 'city'],
    referenceSolution: `SELECT p.name, p.player_id, p.dob, t.city
FROM players AS p, teams AS t
WHERE p.team_id = t.team_id
  AND t.name = 'Rainbow';`,
    hint: 'Join `players` and `teams` on `team_id` and filter `t.name = \'Rainbow\'`.',
  },
  {
    id: 'sql-16',
    code: 'SQL-16',
    title: "Other Teams in Amigos' City",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['Self Join'],
    source: 'PDF Practice Set',
    prompt: "Find the names of the teams which belong to the same city as the team `'Amigos'` (excluding `'Amigos'` itself).",
    relevantTables: ['teams'],
    expectedColumnsHint: ['name'],
    referenceSolution: `SELECT t2.name
FROM teams AS t1, teams AS t2
WHERE t1.name = 'Amigos'
  AND t2.name <> 'Amigos'
  AND t1.city = t2.city;`,
    hint: 'Use a self-join on `teams` matching `t1.city = t2.city` with `t2.name <> \'Amigos\'`.',
  },
  {
    id: 'sql-17',
    code: 'SQL-17',
    title: "Gita Das's Department Name",
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['NATURAL JOIN'],
    source: 'PDF Practice Set',
    prompt: 'Find the name of the department in which `Gita Das` is studying.',
    relevantTables: ['departments', 'students'],
    expectedColumnsHint: ['department_name'],
    referenceSolution: `SELECT department_name
FROM departments NATURAL JOIN students
WHERE student_fname = 'Gita'
  AND student_lname = 'Das';`,
    hint: 'Join `departments` and `students` on `department_code`.',
  },
  {
    id: 'sql-18',
    code: 'SQL-18',
    title: 'Male Students in Block_2',
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['NATURAL JOIN', 'Filtering'],
    source: 'PDF Practice Set',
    prompt: "Find the roll number of all male students (`gender = 'M'`) whose department building is `'Block_2'`.",
    relevantTables: ['departments', 'students'],
    expectedColumnsHint: ['roll_no'],
    referenceSolution: `SELECT roll_no
FROM departments NATURAL JOIN students
WHERE department_building = 'Block_2'
  AND gender = 'M';`,
    hint: "Note: building values in `departments` use underscores (`'Block_1'`, `'Block_2'`).",
  },
  {
    id: 'sql-19',
    code: 'SQL-19',
    title: 'Students in Block_1',
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['NATURAL JOIN'],
    source: 'PDF Practice Set',
    prompt: "Find the first name, last name, and roll number of students whose department building is `'Block_1'`.",
    relevantTables: ['departments', 'students'],
    expectedColumnsHint: ['student_fname', 'student_lname', 'roll_no'],
    referenceSolution: `SELECT student_fname, student_lname, roll_no
FROM departments NATURAL JOIN students
WHERE department_building = 'Block_1';`,
    hint: "Join `departments` and `students`, filter `department_building = 'Block_1'`.",
  },
  {
    id: 'sql-20',
    code: 'SQL-20',
    title: 'Members Who Never Issued Any Book',
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Medium',
    tags: ['NOT EXISTS', 'Correlated Subquery'],
    source: 'PDF Practice Set',
    prompt: 'Find out all details (`*`) of the members who have not issued any books.',
    relevantTables: ['members', 'book_issue'],
    referenceSolution: `SELECT *
FROM members
WHERE NOT EXISTS (
    SELECT *
    FROM book_issue
    WHERE members.member_no = book_issue.member_no
);`,
    hint: 'Use `NOT EXISTS` or `member_no NOT IN (SELECT member_no FROM book_issue)`.',
  },
  {
    id: 'sql-21',
    code: 'SQL-21',
    title: 'Courses Taught in Both Fall & Spring',
    type: 'sql',
    database: 'universitydb',
    difficulty: 'Medium',
    tags: ['INTERSECT', 'Subquery'],
    source: 'PDF Practice Set',
    prompt: 'Find out the titles of courses which have been taught in both `Fall` semester and `Spring` semester.',
    relevantTables: ['course', 'section'],
    expectedColumnsHint: ['title'],
    referenceSolution: `SELECT title
FROM course
WHERE course_id IN (
    (SELECT course_id FROM section WHERE semester = 'Fall')
    INTERSECT
    (SELECT course_id FROM section WHERE semester = 'Spring')
);`,
    hint: 'Intersect `course_id` values from `Fall` and `Spring` sections, then fetch `title` from `course`.',
  },
  {
    id: 'sql-22',
    code: 'SQL-22',
    title: 'Students Per Building (2005–2008)',
    type: 'sql',
    database: 'universitydb',
    difficulty: 'Medium',
    tags: ['JOIN', 'COUNT DISTINCT', 'GROUP BY'],
    source: 'PDF Practice Set',
    prompt: 'Find out the number of distinct students who have studied in each building from `2005` till `2008` (including `2005` and `2008`). Display the student count and `building`.',
    relevantTables: ['section', 'takes', 'student'],
    expectedColumnsHint: ['count', 'building'],
    referenceSolution: `SELECT COUNT(DISTINCT st.id), building
FROM section AS se, takes AS t, student AS st
WHERE st.id = t.id
  AND t.course_id = se.course_id
  AND t.sec_id = se.sec_id
  AND t.semester = se.semester
  AND t.year = se.year
  AND (t.year >= 2005 AND t.year <= 2008)
GROUP BY building;`,
    hint: 'Join `section` and `takes` on all 4 section key columns (`course_id`, `sec_id`, `semester`, `year`), and count `DISTINCT st.id`.',
  },
  {
    id: 'sql-23',
    code: 'SQL-23',
    title: "Issue Dates for 'Learning with Python'",
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Medium',
    tags: ['JOIN', 'DISTINCT'],
    source: 'PDF Practice Set',
    prompt: "Find out the distinct dates (`doi`) when one or more copies of the book titled `'Learning with Python'` have been issued.",
    relevantTables: ['book_catalogue', 'book_copies', 'book_issue'],
    expectedColumnsHint: ['doi'],
    referenceSolution: `SELECT DISTINCT bi.doi
FROM book_catalogue AS bkcat
INNER JOIN book_copies AS bcp USING (isbn_no)
INNER JOIN book_issue AS bi USING (accession_no)
WHERE bkcat.title = 'Learning with Python';`,
    hint: 'Chain `book_catalogue` -> `book_copies` -> `book_issue` and select `DISTINCT doi`.',
  },
  {
    id: 'sql-24',
    code: 'SQL-24',
    title: 'Max-Salary Instructors in High-Avg Departments',
    type: 'sql',
    database: 'universitydb',
    difficulty: 'Hard',
    tags: ['CTE', 'HAVING', 'Subquery'],
    source: 'PDF Practice Set',
    prompt: "Let D be the set of all departments whose average salary is strictly more than the maximum salary of the `'Psychology'` department. Find the `name` and `salary` of the instructor(s) who have the maximum salary in each department in D.",
    relevantTables: ['instructor'],
    expectedColumnsHint: ['name', 'salary'],
    referenceSolution: `WITH temp_table(iname, isalary, idept_name) AS (
    SELECT i.name, i.salary, i.dept_name
    FROM instructor i
    WHERE i.dept_name IN (
        SELECT dept_name
        FROM instructor
        GROUP BY dept_name
        HAVING AVG(salary) > (
            SELECT MAX(salary)
            FROM instructor
            WHERE dept_name = 'Psychology'
        )
    )
)
SELECT iname, isalary
FROM temp_table
WHERE (idept_name, isalary) IN (
    SELECT idept_name, MAX(isalary)
    FROM temp_table
    GROUP BY idept_name
);`,
    solutionNote: "Using tuple matching `(idept_name, isalary) IN (...)` avoids accidentally matching an instructor from another department who happens to earn the same amount as another department's maximum.",
    hint: 'Use a `WITH` CTE to collect instructors in departments in D, then match `(dept_name, salary)` against each department\'s max salary.',
  },
  {
    id: 'sql-25',
    code: 'SQL-25',
    title: 'Count of Fall-Only Courses',
    type: 'sql',
    database: 'universitydb',
    difficulty: 'Medium',
    tags: ['EXCEPT', 'COUNT'],
    source: 'PDF Practice Set',
    prompt: 'Write a SQL statement to find out the number of courses which have been taught in `Fall` semester but never in `Spring` semester.',
    relevantTables: ['section'],
    expectedColumnsHint: ['count'],
    referenceSolution: `SELECT COUNT(*)
FROM (
    (SELECT course_id FROM section WHERE semester = 'Fall')
    EXCEPT
    (SELECT course_id FROM section WHERE semester = 'Spring')
) AS temp_table;`,
    hint: 'Wrap `EXCEPT` in a subquery inside `FROM (...) AS t` and apply `COUNT(*)`.',
  },
  {
    id: 'sql-26',
    code: 'SQL-26',
    title: "Instructors With Most Classes on Day 'W'",
    type: 'sql',
    database: 'universitydb',
    difficulty: 'Hard',
    tags: ['CTE', 'GROUP BY', 'ALL'],
    source: 'PDF Practice Set',
    prompt: "Print `name`, `id`, and `num_count` of the instructor(s) who have taught the maximum number of classes on day `'W'`. (`num_count` is the number of classes they took on day `'W'`.)",
    relevantTables: ['section', 'time_slot', 'teaches', 'instructor'],
    expectedColumnsHint: ['name', 'iid', 'icount'],
    referenceSolution: `WITH temp_table(iid, icount) AS (
    SELECT i.id, COUNT(*)
    FROM section se, time_slot ts, teaches t, instructor i
    WHERE se.time_slot_id = ts.time_slot_id
      AND se.course_id = t.course_id
      AND se.sec_id = t.sec_id
      AND se.semester = t.semester
      AND se.year = t.year
      AND t.id = i.id
      AND ts.day = 'W'
    GROUP BY i.id
)
SELECT name, iid, icount
FROM temp_table, instructor
WHERE temp_table.iid = instructor.id
  AND icount >= ALL (SELECT icount FROM temp_table);`,
    hint: 'Count classes per instructor where `ts.day = \'W\'` in a CTE, then filter with `icount >= ALL (...)` to include ties.',
  },
  {
    id: 'sql-27',
    code: 'SQL-27',
    title: 'Fourth Referees for Matches on 2020-05-19',
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['JOIN', 'Date'],
    source: 'PDF Practice Set',
    prompt: "Find the names of the fourth referees (`fourth_referee`) and the match number (`match_num`) of all matches played on `'2020-05-19'`.",
    relevantTables: ['referees', 'match_referees', 'matches'],
    expectedColumnsHint: ['name', 'match_num'],
    referenceSolution: `SELECT name, match_num
FROM referees
INNER JOIN match_referees
  ON referees.referee_id = match_referees.fourth_referee
INNER JOIN matches USING (match_num)
WHERE match_date = '2020-05-19';`,
    hint: 'Join `referees` to `match_referees.fourth_referee`, then join `matches` on `match_num`.',
  },
  {
    id: 'sql-28',
    code: 'SQL-28',
    title: 'Research Scholars Without Issued Books',
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Hard',
    tags: ['EXCEPT', 'Subquery'],
    source: 'PDF Practice Set',
    prompt: "Find out the first and last names of research scholars (`member_type = 'RS'`) who have not issued any books.",
    relevantTables: ['students', 'members', 'book_issue'],
    expectedColumnsHint: ['student_fname', 'student_lname'],
    referenceSolution: `SELECT student_fname, student_lname
FROM students
WHERE roll_no IN (
    SELECT roll_no
    FROM members
    WHERE member_no IN (
        (SELECT member_no FROM members WHERE member_type = 'RS')
        EXCEPT
        (SELECT DISTINCT member_no FROM book_issue)
    )
);`,
    hint: "Find RS members minus members appearing in `book_issue`, then map `roll_no` back to `students`.",
  },
  {
    id: 'sql-29',
    code: 'SQL-29',
    title: "Oldest Player of Team 'All Stars'",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['MIN', 'Subquery', 'JOIN'],
    source: 'PDF Practice Set',
    prompt: "Write a SQL statement to find out the name of the oldest player from the team named `'All Stars'`.",
    relevantTables: ['players', 'teams'],
    expectedColumnsHint: ['name'],
    referenceSolution: `SELECT p.name
FROM players p
JOIN teams t ON p.team_id = t.team_id
WHERE t.name = 'All Stars'
  AND p.dob = (
      SELECT MIN(pl.dob)
      FROM players pl
      JOIN teams te ON te.team_id = pl.team_id
      WHERE te.name = 'All Stars'
  );`,
    solutionNote: "Remember: oldest player means earliest (`MIN`) `dob`! Also filter the outer query by `'All Stars'` so you don't accidentally match a player with the same DOB on another team.",
    hint: 'Oldest means smallest (`MIN`) date of birth (`dob`).',
  },
  {
    id: 'sql-30',
    code: 'SQL-30',
    title: 'Books Issued Only to PG (Not UG) Students',
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Hard',
    tags: ['EXCEPT', 'NATURAL JOIN', 'Subquery'],
    source: 'PDF Practice Set',
    prompt: "Find the unique book titles which are issued to `'PG'` students but NOT to `'UG'` students.",
    relevantTables: ['book_catalogue', 'book_copies', 'book_issue', 'members'],
    expectedColumnsHint: ['title'],
    referenceSolution: `SELECT DISTINCT title
FROM book_catalogue
WHERE isbn_no IN (
    SELECT isbn_no
    FROM book_issue NATURAL JOIN book_copies
    WHERE member_no IN (
        SELECT member_no
        FROM members NATURAL JOIN book_issue
        WHERE member_type = 'PG'
    )
    EXCEPT
    SELECT isbn_no
    FROM book_issue NATURAL JOIN book_copies
    WHERE member_no IN (
        SELECT member_no
        FROM members NATURAL JOIN book_issue
        WHERE member_type = 'UG'
    )
);`,
    hint: 'Find ISBNs issued to PG members, `EXCEPT` ISBNs issued to UG members, then select `DISTINCT title`.',
  },

  // ---- Extra OPPE SQL Set (Q31-Q42) ----
  {
    id: 'sql-31',
    code: 'SQL-31',
    title: 'Teams With Yellow Home Jersey',
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['WHERE', 'Filtering'],
    source: 'Extra OPPE Set',
    prompt: "Q002flisdb: Write an SQL query to find the name of the teams whose home jersey color is `'Yellow'`.",
    relevantTables: ['teams'],
    expectedColumnsHint: ['name'],
    referenceSolution: `SELECT name
FROM teams
WHERE jersey_home_color = 'Yellow';`,
    hint: "Filter `jersey_home_color = 'Yellow'` on the `teams` table.",
  },
  {
    id: 'sql-32',
    code: 'SQL-32',
    title: "Player IDs Starting with 'V'",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['LIKE', 'Filtering'],
    source: 'Extra OPPE Set',
    prompt: "Q001flisdb: Write an SQL query to find the player IDs of the players whose name starts with `'V'`.",
    relevantTables: ['players'],
    expectedColumnsHint: ['player_id'],
    referenceSolution: `SELECT player_id
FROM players
WHERE name LIKE 'V%';`,
    hint: "Use `LIKE 'V%'` on `players.name`.",
  },
  {
    id: 'sql-33',
    code: 'SQL-33',
    title: 'Match Dates With Host Score Not Between 1 and 4',
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['NOT BETWEEN'],
    source: 'Extra OPPE Set',
    prompt: 'Q001flisdb: Write an SQL query to find the match dates where the host team score is not between 1 and 4.',
    relevantTables: ['matches'],
    expectedColumnsHint: ['match_date'],
    referenceSolution: `SELECT match_date
FROM matches
WHERE host_team_score NOT BETWEEN 1 AND 4;`,
    hint: 'Use `WHERE host_team_score NOT BETWEEN 1 AND 4`.',
  },
  {
    id: 'sql-34',
    code: 'SQL-34',
    title: "Manager Name of Team 'Arawali'",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['JOIN'],
    source: 'Extra OPPE Set',
    prompt: "Q001flisdb: Write an SQL query to find the name of the manager of team `'Arawali'`.",
    relevantTables: ['managers', 'teams'],
    expectedColumnsHint: ['name'],
    referenceSolution: `SELECT m.name
FROM managers m
JOIN teams t ON m.team_id = t.team_id
WHERE t.name = 'Arawali';`,
    hint: "Join `managers` and `teams` on `team_id` where `t.name = 'Arawali'`.",
  },
  {
    id: 'sql-35',
    code: 'SQL-35',
    title: "Youngest Player of Team 'Thunder'",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['MAX', 'Subquery', 'JOIN'],
    source: 'Extra OPPE Set',
    prompt: "Q010flisdb: Write an SQL query to find the `name` and `dob` (date of birth) of the youngest player of the team `'Thunder'`.",
    relevantTables: ['players', 'teams'],
    expectedColumnsHint: ['name', 'dob'],
    referenceSolution: `SELECT p.name, p.dob
FROM players p
JOIN teams t ON p.team_id = t.team_id
WHERE t.name = 'Thunder'
  AND p.dob = (
      SELECT MAX(p2.dob)
      FROM players p2
      JOIN teams t2 ON p2.team_id = t2.team_id
      WHERE t2.name = 'Thunder'
  );`,
    hint: 'Youngest means latest (`MAX`) date of birth (`dob`).',
  },
  {
    id: 'sql-36',
    code: 'SQL-36',
    title: 'Players With Jersey 14 or 16 & Their Manager',
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['JOIN', 'IN'],
    source: 'Extra OPPE Set',
    prompt: 'Q001flisdb: Print the `name`, `jersey_no`, and the name of the manager (of the team) of each player whose jersey number is either `14` or `16`.',
    relevantTables: ['players', 'managers'],
    expectedColumnsHint: ['name', 'jersey_no', 'manager_name'],
    referenceSolution: `SELECT p.name, p.jersey_no, m.name AS manager_name
FROM players p
JOIN managers m ON p.team_id = m.team_id
WHERE p.jersey_no IN (14, 16);`,
    hint: 'Join `players` and `managers` directly on `team_id` and filter `p.jersey_no IN (14, 16)`.',
  },
  {
    id: 'sql-37',
    code: 'SQL-37',
    title: 'Details for Players Wearing Jersey 49',
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['JOIN'],
    source: 'Extra OPPE Set',
    prompt: 'Q003flisdb: Find player name, team name, team ID, manager name, and date of birth of manager of each player whose jersey number is `49`.',
    relevantTables: ['players', 'teams', 'managers'],
    expectedColumnsHint: ['player_name', 'team_name', 'team_id', 'manager_name', 'manager_dob'],
    referenceSolution: `SELECT p.name AS player_name, t.name AS team_name, t.team_id, m.name AS manager_name, m.dob AS manager_dob
FROM players p
JOIN teams t ON p.team_id = t.team_id
JOIN managers m ON t.team_id = m.team_id
WHERE p.jersey_no = 49;`,
    hint: 'Join `players`, `teams`, and `managers` on `team_id`.',
  },
  {
    id: 'sql-38',
    code: 'SQL-38',
    title: 'Faculty Who Issued Books in July 2021',
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Medium',
    tags: ['JOIN', 'DISTINCT', 'Date'],
    source: 'Extra OPPE Set',
    prompt: 'Q002lisdb: Find the first name and last name of each faculty who has issued books in July 2021.',
    relevantTables: ['faculty', 'members', 'book_issue'],
    expectedColumnsHint: ['faculty_fname', 'faculty_lname'],
    referenceSolution: `SELECT DISTINCT f.faculty_fname, f.faculty_lname
FROM faculty f
JOIN members m ON f.id = m.id
JOIN book_issue bi ON m.member_no = bi.member_no
WHERE bi.doi BETWEEN '2021-07-01' AND '2021-07-31';`,
    hint: "Join `faculty` -> `members` (on `id`) -> `book_issue` (on `member_no`) and use `DISTINCT`.",
  },
  {
    id: 'sql-39',
    code: 'SQL-39',
    title: "Author First Name of 'Java 8 Programming Black Book'",
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['JOIN'],
    source: 'Extra OPPE Set',
    prompt: "Q001lisdb: Find the first name of the author of the book `'Java 8 Programming Black Book'`.",
    relevantTables: ['book_authors', 'book_catalogue'],
    expectedColumnsHint: ['author_fname'],
    referenceSolution: `SELECT ba.author_fname
FROM book_authors ba
JOIN book_catalogue bc ON ba.isbn_no = bc.isbn_no
WHERE bc.title = 'Java 8 Programming Black Book';`,
    hint: 'Join `book_authors` and `book_catalogue` on `isbn_no`.',
  },
  {
    id: 'sql-40',
    code: 'SQL-40',
    title: 'Students Born After 2003-02-09 Per Department',
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['GROUP BY', 'COUNT', 'Date'],
    source: 'Extra OPPE Set',
    prompt: "Q001lisdb: Find the `department_code` and the number of students in each department who are born after `'2003-02-09'`.",
    relevantTables: ['students'],
    expectedColumnsHint: ['department_code', 'num_students'],
    referenceSolution: `SELECT department_code, COUNT(*) AS num_students
FROM students
WHERE dob > '2003-02-09'
GROUP BY department_code;`,
    hint: "Filter `dob > '2003-02-09'`, then `GROUP BY department_code`.",
  },
  {
    id: 'sql-41',
    code: 'SQL-41',
    title: "Books Whose Title Contains 'Science'",
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['LIKE', 'Pattern Matching'],
    source: 'Extra OPPE Set',
    prompt: "Q002lisdb: Find the book title and publisher of those books whose title contains `'Science'` in it.",
    relevantTables: ['book_catalogue'],
    expectedColumnsHint: ['title', 'publisher'],
    referenceSolution: `SELECT title, publisher
FROM book_catalogue
WHERE title LIKE '%Science%';`,
    hint: "Use `WHERE title LIKE '%Science%'`.",
  },
  {
    id: 'sql-42',
    code: 'SQL-42',
    title: 'Details for Players Wearing Jersey 59',
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['JOIN'],
    source: 'Extra OPPE Set',
    prompt: 'Q002flisdb: Find the player name, date of birth, team name, and manager name of each player whose jersey number is `59`.',
    relevantTables: ['players', 'teams', 'managers'],
    expectedColumnsHint: ['player_name', 'dob', 'team_name', 'manager_name'],
    referenceSolution: `SELECT p.name AS player_name, p.dob, t.name AS team_name, m.name AS manager_name
FROM players p
JOIN teams t ON p.team_id = t.team_id
JOIN managers m ON t.team_id = m.team_id
WHERE p.jersey_no = 59;`,
    hint: 'Join `players`, `teams`, and `managers` on `team_id`, filtering `p.jersey_no = 59`.',
  },

  // ---- Week 2 & Week 3 Graded SQL Set (Q43-Q52) ----
  {
    id: 'sql-43',
    code: 'SQL-43',
    title: 'Matches Where Host Scored Less Than Guest',
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['WHERE', 'Comparison'],
    source: 'Week 2 Graded',
    prompt: 'Q004flisdb: Write an SQL statement to find the match numbers and match dates of those matches in which the host team scored less (goals) than the guest team.',
    relevantTables: ['matches'],
    expectedColumnsHint: ['match_num', 'match_date'],
    referenceSolution: `SELECT match_num, match_date
FROM matches
WHERE host_team_score < guest_team_score;`,
  },
  {
    id: 'sql-44',
    code: 'SQL-44',
    title: "City & Playground of Teams With 'Pink' Away Jersey",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['WHERE', 'Filtering'],
    source: 'Week 2 Graded',
    prompt: "Q005flisdb: Write an SQL statement to find the city and playground of the teams whose away-jersey color (`jersey_away_color`) is `'Pink'`.",
    relevantTables: ['teams'],
    expectedColumnsHint: ['city', 'playground'],
    referenceSolution: `SELECT city, playground
FROM teams
WHERE jersey_away_color = 'Pink';`,
  },
  {
    id: 'sql-45',
    code: 'SQL-45',
    title: "Player IDs & Names From Team 'Arawali'",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['JOIN'],
    source: 'Week 2 Graded',
    prompt: "Q004flisdb: Write an SQL statement to find the player id and name of players from the team `'Arawali'`.",
    relevantTables: ['players', 'teams'],
    expectedColumnsHint: ['player_id', 'name'],
    referenceSolution: `SELECT players.player_id, players.name
FROM players
JOIN teams ON players.team_id = teams.team_id
WHERE teams.name = 'Arawali';`,
    solutionNote: "Qualify `players.name` because both `players` and `teams` have a `name` column in PostgreSQL.",
  },
  {
    id: 'sql-46',
    code: 'SQL-46',
    title: "ME Students Born After '2003-06-15'",
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['WHERE', 'Date'],
    source: 'Week 2 Graded',
    prompt: "Q003lisdb: Write an SQL statement to find the first names and dob (`student_fname`, `dob`) of students who belong to the department with department code `'ME'` and who were born after `'2003-06-15'`.",
    relevantTables: ['students'],
    expectedColumnsHint: ['student_fname', 'dob'],
    referenceSolution: `SELECT student_fname, dob
FROM students
WHERE department_code = 'ME'
  AND dob > '2003-06-15';`,
  },
  {
    id: 'sql-47',
    code: 'SQL-47',
    title: "Faculty First Names in 'Mechanical Engineering'",
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['JOIN'],
    source: 'Week 2 Graded',
    prompt: "Q001lisdb: Write an SQL statement to find the first names of faculty (`faculty_fname`) who belong to the department `'Mechanical Engineering'`.",
    relevantTables: ['faculty', 'departments'],
    expectedColumnsHint: ['faculty_fname'],
    referenceSolution: `SELECT faculty_fname
FROM faculty
JOIN departments
  ON faculty.department_code = departments.department_code
WHERE departments.department_name = 'Mechanical Engineering';`,
  },
  {
    id: 'sql-48',
    code: 'SQL-48',
    title: "Match & Fourth Referee on '2020-05-21'",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['JOIN', 'Date'],
    source: 'Week 3 Graded',
    prompt: "Q003flisdb: Write an SQL statement to find the match number of the match held on `'2020-05-21'` and the name of the fourth referee who refereed that match. Print `match_num` first, followed by respective fourth referee name. Note: fourth referee is to be obtained from the `'fourth_referee'` attribute.",
    relevantTables: ['match_referees', 'matches', 'referees'],
    expectedColumnsHint: ['match_num', 'name'],
    referenceSolution: `SELECT mr.match_num, r.name
FROM match_referees mr
JOIN matches m ON mr.match_num = m.match_num
JOIN referees r ON mr.fourth_referee = r.referee_id
WHERE m.match_date = '2020-05-21';`,
  },
  {
    id: 'sql-49',
    code: 'SQL-49',
    title: "Youngest Player of Team 'All Stars'",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['Subquery', 'ORDER BY', 'LIMIT'],
    source: 'Week 3 Graded',
    prompt: "Q001flisdb: Write an SQL statement to find the name of the youngest player in the team named `'All Stars'`.",
    relevantTables: ['players', 'teams'],
    expectedColumnsHint: ['name'],
    referenceSolution: `SELECT name
FROM players
WHERE team_id = (
    SELECT team_id
    FROM teams
    WHERE name = 'All Stars'
)
ORDER BY dob DESC
LIMIT 1;`,
  },
  {
    id: 'sql-50',
    code: 'SQL-50',
    title: "Players of 'Amigos' or 'Black Eagles'",
    type: 'sql',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['JOIN', 'IN'],
    source: 'Week 3 Graded',
    prompt: "Q003flisdb: Write an SQL statement to find the `name` and `dob` of the players who belong to the team names `'Amigos'` or `'Black Eagles'`.",
    relevantTables: ['players', 'teams'],
    expectedColumnsHint: ['name', 'dob'],
    referenceSolution: `SELECT p.name, p.dob
FROM players p
JOIN teams t ON p.team_id = t.team_id
WHERE t.name IN ('Amigos', 'Black Eagles');`,
  },
  {
    id: 'sql-51',
    code: 'SQL-51',
    title: 'Students Who Have Issued at Least One Book',
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Medium',
    tags: ['JOIN', 'DISTINCT'],
    source: 'Week 3 Graded',
    prompt: 'Q001lisdb: Write an SQL statement to find `student_fname` and `student_lname` of all students who have issued (borrowed) at least one book.',
    relevantTables: ['students', 'members', 'book_issue'],
    expectedColumnsHint: ['student_fname', 'student_lname'],
    referenceSolution: `SELECT DISTINCT s.student_fname, s.student_lname
FROM students s
JOIN members m ON s.roll_no = m.roll_no
JOIN book_issue bi ON m.member_no = bi.member_no;`,
  },
  {
    id: 'sql-52',
    code: 'SQL-52',
    title: "Copy Count for Books Containing 'Easy'",
    type: 'sql',
    database: 'lisdb',
    difficulty: 'Medium',
    tags: ['JOIN', 'LIKE', 'GROUP BY', 'COUNT'],
    source: 'Week 3 Graded',
    prompt: "Q005lisdb: Write an SQL statement to find the book titles and the number of copies of the books which have the word `'Easy'` in their title.",
    relevantTables: ['book_catalogue', 'book_copies'],
    expectedColumnsHint: ['title', 'number_of_copies'],
    referenceSolution: `SELECT bc.title, COUNT(bcp.accession_no) AS number_of_copies
FROM book_catalogue bc
JOIN book_copies bcp ON bc.isbn_no = bcp.isbn_no
WHERE bc.title LIKE '%Easy%'
GROUP BY bc.isbn_no, bc.title;`,
  },
];
