import type { Question } from '../types';

const makeStarter = (inputFile: string, hintComment: string) => `import psycopg2
import sys
import os

conn = None

try:
    with open("${inputFile}", "r") as f:
        input_val = f.read().strip()

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    # ${hintComment}
    cur.execute("""
        SELECT 1
    """)

    rows = cur.fetchall()
    for row in rows:
        print(row)

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()
`;

export const PYTHON_QUESTIONS: Question[] = [
  {
    id: 'py-01',
    code: 'PY-01',
    title: 'Formatted Manager, Team & Masked Jersey Color',
    type: 'python',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['psycopg2', 'String Formatting', 'JOIN'],
    source: 'Python-PG Set',
    inputFilename: 'city.txt',
    outputFormat: 'formatted_manager,team_lower,masked_color',
    sampleOutput: 'KARAN-MALHOTRA,royal strikers,Gr**n\nRAVI-KUMAR,amigos,Y*ll*w\nSURESH-MENON,all stars,Bl**',
    extraNote: 'The output may have multiple lines if there are multiple matches. Print one line per match, comma-separated with no extra spaces.',
    prompt: `Write a Python program to print the formatted manager name, lowercase team name, and masked jersey home color for teams located in a given city.

The city name is given in a file named **city.txt** residing in the same folder as the Python program file.

Note the following:
- The output must be sorted in ascending order of the manager's name.
- **Formatted manager name:** Convert the manager's name to UPPERCASE and replace any spaces with hyphens (e.g., \`"Ravi Kumar"\` becomes \`"RAVI-KUMAR"\`).
- **Lowercase team name:** Convert the team name to entirely lowercase.
- **Masked jersey home color:** Replace all vowels (\`a, e, i, o, u, A, E, I, O, U\`) in the color with an asterisk \`*\` (e.g., \`"Blue"\` becomes \`"Bl**"\`).`,
    relevantTables: ['managers', 'teams'],
    starterCode: makeStarter('city.txt', 'Write your SQL query filtering by t.city = %s and format the output'),
    testCases: [
      { id: 't1', label: 'Test Case 1 — Mumbai', inputFilename: 'city.txt', inputContent: 'Mumbai', note: '3 matching teams' },
      { id: 't2', label: 'Test Case 2 — Bangalore', inputFilename: 'city.txt', inputContent: 'Bangalore', note: '2 matching teams' },
      { id: 't3', label: 'Test Case 3 — Kolkata', inputFilename: 'city.txt', inputContent: 'Kolkata', note: '2 matching teams' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

def format_manager(name):
    return name.upper().replace(" ", "-")

def lower_team(name):
    return name.lower()

def mask_color(color):
    vowels = "aeiouAEIOU"
    return "".join(["*" if c in vowels else c for c in color])

conn = None

try:
    with open("city.txt", "r") as f:
        city_input = f.read().strip()

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''select m.name,
                          t.name,
                          t.jersey_home_color
                   from managers m
                   join teams t on m.team_id = t.team_id
                   where t.city = %s
                   order by m.name''', (city_input,))

    result = cur.fetchall()

    for row in result:
        m_name = row[0]
        t_name = row[1]
        color = row[2]

        f_mgr = format_manager(m_name)
        l_team = lower_team(t_name)
        m_col = mask_color(color)

        print(f_mgr + ',' + l_team + ',' + m_col)

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-02',
    code: 'PY-02',
    title: 'Player Initials & Hex Jersey Below League Avg',
    type: 'python',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['psycopg2', 'Subquery', 'Hex'],
    source: 'Python-PG Set',
    inputFilename: 'manager.txt',
    outputFormat: 'player_initials,team_name,hex_jersey',
    sampleOutput: 'R.N.,Amigos,0x7\nS.,Amigos,0xA\nV.V.,Amigos,0xE',
    extraNote: 'The output may have multiple lines if there are multiple matches. Print one line per match, comma-separated with no extra spaces.',
    prompt: `Write a Python program to print the player initials, team name, and hexadecimal jersey number for players who play under a given manager, but only if the player's jersey number is strictly less than the average jersey number of all players in the league.

The manager's name is given in a file named **manager.txt** residing in the same folder as the Python program file.

Note the following:
- The output must be sorted in ascending order of the player's name.
- **Player initials:** Extract the first letter of each word in the player's name, capitalize it, and append a dot (e.g., \`"Ravi Kumar"\` becomes \`"R.K."\`).
- **Team name:** Kept as is.
- **Hexadecimal jersey number:** Convert the integer jersey number to a hexadecimal string, prefixed with \`"0x"\` and in uppercase (e.g., jersey \`26\` becomes \`"0x1A"\`).`,
    relevantTables: ['players', 'teams', 'managers'],
    starterCode: makeStarter('manager.txt', 'Join players, teams, managers and filter jersey_no < (SELECT AVG(jersey_no) FROM players)'),
    testCases: [
      { id: 't1', label: 'Test Case 1 — Ravi Kumar', inputFilename: 'manager.txt', inputContent: 'Ravi Kumar', note: 'Amigos squad' },
      { id: 't2', label: 'Test Case 2 — Suresh Menon', inputFilename: 'manager.txt', inputContent: 'Suresh Menon', note: 'All Stars squad' },
      { id: 't3', label: 'Test Case 3 — Anil Deshmukh', inputFilename: 'manager.txt', inputContent: 'Anil Deshmukh', note: 'Rainbow squad' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

def get_initials(name):
    return "".join([word[0].upper() + "." for word in name.split()])

def hex_jersey(jersey_no):
    return hex(int(jersey_no)).upper().replace("0X", "0x")

conn = None

try:
    with open("manager.txt", "r") as f:
        mgr_input = f.read().strip()

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''select p.name,
                          t.name,
                          p.jersey_no
                   from players p
                   join teams t on p.team_id = t.team_id
                   join managers m on t.team_id = m.team_id
                   where m.name = %s
                   and p.jersey_no < (select avg(jersey_no) from players)
                   order by p.name''', (mgr_input,))

    result = cur.fetchall()

    for row in result:
        p_name = row[0]
        t_name = row[1]
        jersey = row[2]

        p_init = get_initials(p_name)
        h_jer = hex_jersey(jersey)

        print(p_init + ',' + t_name + ',' + h_jer)

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-03',
    code: 'PY-03',
    title: 'Formatted Book Issues by Department',
    type: 'python',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['psycopg2', 'Date Formatting', 'JOIN'],
    source: 'Python-PG Set',
    inputFilename: 'dept.txt',
    outputFormat: 'formatted_doi,roll_lower,masked_acc',
    sampleOutput: '10/04/2021,cs21b002,ACC10*\n10/04/2021,cs21b001,ACC10*',
    extraNote: 'The output may have multiple lines if there are multiple matches. Print one line per match, comma-separated with no extra spaces.',
    prompt: `Write a Python program to print the formatted date of issue, lowercase student roll number, and masked accession number for books issued to students belonging to a given department.

The department code is given in a file named **dept.txt** residing in the same folder as the Python program file.

Note the following:
- The output must be sorted in ascending order of the date of issue.
- **Formatted date of issue:** Convert the date to the format \`"DD/MM/YYYY"\`.
- **Lowercase roll number:** Convert the roll number to entirely lowercase.
- **Masked accession number:** Replace the last character of the accession number with an asterisk \`*\` (e.g., \`"ACC123"\` becomes \`"ACC12*"\`).`,
    relevantTables: ['book_issue', 'members', 'students'],
    starterCode: makeStarter('dept.txt', 'Join book_issue, members, students and filter by s.department_code = %s'),
    testCases: [
      { id: 't1', label: 'Test Case 1 — CS', inputFilename: 'dept.txt', inputContent: 'CS', note: 'Computer Science' },
      { id: 't2', label: 'Test Case 2 — EE', inputFilename: 'dept.txt', inputContent: 'EE', note: 'Electrical Engg' },
      { id: 't3', label: 'Test Case 3 — ME', inputFilename: 'dept.txt', inputContent: 'ME', note: 'Mechanical Engg' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

def format_date(date):
    return f"{date.day:02d}/{date.month:02d}/{date.year}"

def lower_roll(roll):
    return roll.lower()

def mask_acc(acc):
    return acc[:-1] + "*"

conn = None

try:
    with open("dept.txt", "r") as f:
        dept_input = f.read().strip()

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''select bi.doi,
                          s.roll_no,
                          bi.accession_no
                   from book_issue bi
                   join members m on bi.member_no = m.member_no
                   join students s on m.roll_no = s.roll_no
                   where s.department_code = %s
                   order by bi.doi''', (dept_input,))

    result = cur.fetchall()

    for row in result:
        doi = row[0]
        roll = row[1]
        acc = row[2]

        f_doi = format_date(doi)
        l_roll = lower_roll(roll)
        m_acc = mask_acc(acc)

        print(f_doi + ',' + l_roll + ',' + m_acc)

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-04',
    code: 'PY-04',
    title: 'Abbreviated Recent Books Issued to Member',
    type: 'python',
    database: 'lisdb',
    difficulty: 'Medium',
    tags: ['psycopg2', 'Subquery', 'String Formatting'],
    source: 'Python-PG Set',
    inputFilename: 'member.txt',
    outputFormat: 'abbrev_title,formatted_year,accession_no',
    sampleOutput: 'DSH,Pub: 2020,ACC105',
    extraNote: 'The output may have multiple lines if there are multiple matches. Print one line per match, comma-separated with no extra spaces.',
    prompt: `Write a Python program to print the abbreviated book title, formatted publication year, and accession number for books issued to a given member, but only if the book's publication year is strictly greater than the average publication year of all books in the catalogue.

The member number is given in a file named **member.txt** residing in the same folder as the Python program file.

Note the following:
- The output must be sorted in ascending order of the book title.
- **Abbreviated book title:** The first letter of each word in the title, capitalized and joined together (e.g., \`"Programming in C"\` becomes \`"PIC"\`).
- **Formatted publication year:** Prefix the year with \`"Pub: "\` (e.g., \`"Pub: 2020"\`).
- **Accession number:** Kept as is.`,
    relevantTables: ['book_issue', 'book_copies', 'book_catalogue'],
    starterCode: makeStarter('member.txt', 'Filter by bi.member_no = %s and bc.year > (SELECT AVG(year) FROM book_catalogue)'),
    testCases: [
      { id: 't1', label: 'Test Case 1 — M001', inputFilename: 'member.txt', inputContent: 'M001', note: 'Gita Das' },
      { id: 't2', label: 'Test Case 2 — M003', inputFilename: 'member.txt', inputContent: 'M003', note: 'Ananya Rao (PG)' },
      { id: 't3', label: 'Test Case 3 — M005', inputFilename: 'member.txt', inputContent: 'M005', note: 'Priya Menon' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

def abbrev_title(title):
    return "".join([word[0].upper() for word in title.split()])

def format_year(year):
    return f"Pub: {year}"

conn = None

try:
    with open("member.txt", "r") as f:
        member_input = f.read().strip()

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''select bc.title,
                          bc.year,
                          bi.accession_no
                   from book_issue bi
                   join book_copies bcp on bi.accession_no = bcp.accession_no
                   join book_catalogue bc on bcp.isbn_no = bc.isbn_no
                   where bi.member_no = %s
                   and bc.year > (select avg(year) from book_catalogue)
                   order by bc.title''', (member_input,))

    result = cur.fetchall()

    for row in result:
        title = row[0]
        year = row[1]
        acc = row[2]

        a_title = abbrev_title(title)
        f_year = format_year(year)

        print(a_title + ',' + f_year + ',' + acc)

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-05',
    code: 'PY-05',
    title: 'Uppercase User, Snake Product & Star Rating',
    type: 'python',
    database: 'ecommercedb',
    difficulty: 'Easy',
    tags: ['psycopg2', 'JOIN', 'String Formatting'],
    source: 'Python-PG Set',
    inputFilename: 'category.txt',
    outputFormat: 'upper_uname,snake_pname,star_rating',
    sampleOutput: 'AARAV SHARMA,smart_watch,*****\nROHAN VERMA,wireless_earbuds,****\nMEERA IYER,mechanical_keyboard,***',
    extraNote: 'The output may have multiple lines if there are multiple matches. Print one line per match, comma-separated with no extra spaces.',
    prompt: `Write a Python program to print the uppercase user name, snake-case product name, and star rating for users who have reviewed products belonging to a given category.

The category name is given in a file named **category.txt** residing in the same folder as the Python program file.

Note the following:
- The output must be sorted in descending order of the rating.
- **Uppercase user name:** Convert the user's name to entirely UPPERCASE.
- **Snake-case product name:** Convert the product name to lowercase and replace all spaces with underscores (e.g., \`"Smart Watch"\` becomes \`"smart_watch"\`).
- **Star rating:** A string of asterisks \`*\` with length equal to the numerical rating (e.g., rating \`4\` becomes \`"****"\`).`,
    relevantTables: ['reviews', 'users', 'product', 'categories'],
    starterCode: makeStarter('category.txt', 'Join reviews, users, product, categories and sort by r.rating DESC'),
    testCases: [
      { id: 't1', label: 'Test Case 1 — Electronics', inputFilename: 'category.txt', inputContent: 'Electronics' },
      { id: 't2', label: 'Test Case 2 — Clothing', inputFilename: 'category.txt', inputContent: 'Clothing' },
      { id: 't3', label: 'Test Case 3 — Books', inputFilename: 'category.txt', inputContent: 'Books' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

def upper_name(name):
    return name.upper()

def snake_case(name):
    return name.lower().replace(" ", "_")

def star_rating(rating):
    return "*" * int(rating)

conn = None

try:
    with open("category.txt", "r") as f:
        cat_input = f.read().strip()

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''select u.user_name,
                          p.product_name,
                          r.rating
                   from reviews r
                   join users u on r.user_id = u.user_id
                   join product p on r.product_id = p.product_id
                   join categories c on p.category_id = c.category_id
                   where c.category_name = %s
                   order by r.rating desc''', (cat_input,))

    result = cur.fetchall()

    for row in result:
        uname = row[0]
        pname = row[1]
        rating = row[2]

        u_name = upper_name(uname)
        s_pname = snake_case(pname)
        s_rating = star_rating(rating)

        print(u_name + ',' + s_pname + ',' + s_rating)

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-06',
    code: 'PY-06',
    title: 'Reversed Product Name & High Total Quantity',
    type: 'python',
    database: 'ecommercedb',
    difficulty: 'Medium',
    tags: ['psycopg2', 'GROUP BY', 'HAVING'],
    source: 'Python-PG Set',
    inputFilename: 'category.txt',
    outputFormat: 'reversed_pname,total_quantity',
    sampleOutput: 'hctaW tramS,5\nsdubraE sseleriW,4',
    extraNote: 'The output may have multiple lines if there are multiple matches. Print one line per match, comma-separated with no extra spaces.',
    prompt: `Write a Python program to print the reversed product name and total quantity ordered for products belonging to a given category, but only if the total quantity ordered for that product is strictly greater than the average order quantity across all single orders in the platform.

The category name is given in a file named **category.txt** residing in the same folder as the Python program file.

Note the following:
- The output must be sorted in ascending order of the product name.
- **Reversed product name:** The characters of the product name reversed (e.g., \`"Phone"\` becomes \`"enohP"\`).
- **Total quantity:** The sum of the quantities ordered for that product.`,
    relevantTables: ['orders', 'product', 'categories'],
    starterCode: makeStarter('category.txt', 'Group by p.product_name with HAVING SUM(o.quantity) > (SELECT AVG(quantity) FROM orders)'),
    testCases: [
      { id: 't1', label: 'Test Case 1 — Electronics', inputFilename: 'category.txt', inputContent: 'Electronics' },
      { id: 't2', label: 'Test Case 2 — Clothing', inputFilename: 'category.txt', inputContent: 'Clothing' },
      { id: 't3', label: 'Test Case 3 — Home Kitchen', inputFilename: 'category.txt', inputContent: 'Home Kitchen' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

def reverse_name(name):
    return name[::-1]

conn = None

try:
    with open("category.txt", "r") as f:
        cat_input = f.read().strip()

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''select p.product_name,
                          sum(o.quantity)
                   from orders o
                   join product p on o.product_id = p.product_id
                   join categories c on p.category_id = c.category_id
                   where c.category_name = %s
                   group by p.product_name
                   having sum(o.quantity) > (select avg(quantity) from orders)
                   order by p.product_name''', (cat_input,))

    result = cur.fetchall()

    for row in result:
        pname = row[0]
        tot_qty = row[1]

        r_pname = reverse_name(pname)

        print(r_pname + ',' + str(tot_qty))

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-07',
    code: 'PY-07',
    title: 'ISBN Numbers for Year L5(x) = 2000 + 5*x + 5',
    type: 'python',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['psycopg2', 'File Input', 'Math'],
    source: 'Exam Framing Set',
    inputFilename: 'number.txt',
    outputFormat: 'isbn_1 isbn_2 isbn_3',
    sampleOutput: '9780070681880 9780131103627',
    extraNote: 'Iterate through the results sorted in ascending order of `isbn_no` and print each ISBN separated by a single space on one line.',
    prompt: `Write a Python program to print the ISBN numbers of books which are published in a given year. Here, the year is obtained as the value of function \`L5(x)\` at \`x\`. You have to read the value of \`x\` from the input file **"number.txt"**, and use it to find the value of \`L5(x)\`. Your program must assume that the file \`number.txt\` resides in the same folder as your Python program.

The line function is given below:
\`L5(x) = 2000 + 5*x + 5\`

Print each ISBN separated by a single space (sorted in ascending order of \`isbn_no\`).`,
    relevantTables: ['book_catalogue'],
    starterCode: makeStarter('number.txt', 'Compute year = 2000 + 5 * int(input_val) + 5 and select isbn_no ordered ascending'),
    testCases: [
      { id: 't1', label: 'Test Case 1 — x = 1 (2010)', inputFilename: 'number.txt', inputContent: '1', note: 'L5(1) = 2010' },
      { id: 't2', label: 'Test Case 2 — x = 2 (2015)', inputFilename: 'number.txt', inputContent: '2', note: 'L5(2) = 2015' },
      { id: 't3', label: 'Test Case 3 — x = 3 (2020)', inputFilename: 'number.txt', inputContent: '3', note: 'L5(3) = 2020' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

conn = None

try:
    with open("number.txt", "r") as f:
        x = int(f.read().strip())

    year = 2000 + 5 * x + 5

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''SELECT isbn_no
                   FROM book_catalogue
                   WHERE year = %s
                   ORDER BY isbn_no''', (year,))

    result = cur.fetchall()
    print(" ".join(row[0] for row in result))

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-08',
    code: 'PY-08',
    title: 'Formatted Main Referee Name for Match Date',
    type: 'python',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['psycopg2', 'JOIN', 'Name Formatting'],
    source: 'Exam Framing Set',
    inputFilename: 'date.txt',
    outputFormat: 'LastName F. [M.]',
    sampleOutput: 'Sarkar A. K.',
    extraNote: 'If multiple matches were played on the same date, print one formatted referee name per line sorted in ascending order of the full referee name.',
    prompt: `Write a Python program to output the name of the main referee for a given match date (in \`yyyy-mm-dd\` format). The input to your program is a file named **"date.txt"** that has the match date as the first word of the file. Your program must assume that \`date.txt\` resides in the same folder as your Python program.

The output name has to be formatted as follows:
The **last name** is displayed followed by a space, the initial of the **first name**, a full stop, and (if a middle name exists) a space followed by the initial of the **middle name** and a full stop.

- For example, if the name of the main referee is \`"Kennedy Sapam"\`, the output must be \`"Sapam K."\`.
- If the name of the main referee is \`"Asit Kumar Sarkar"\`, the output must be \`"Sarkar A. K."\`.`,
    relevantTables: ['match_referees', 'referees', 'matches'],
    starterCode: makeStarter('date.txt', 'Read first word from date.txt, join matches -> match_referees -> referees on main referee'),
    testCases: [
      { id: 't1', label: 'Test Case 1 — 2020-05-19', inputFilename: 'date.txt', inputContent: '2020-05-19', note: '2 matches (2-word names)' },
      { id: 't2', label: 'Test Case 2 — 2020-06-12', inputFilename: 'date.txt', inputContent: '2020-06-12', note: '3-word name (Asit Kumar Sarkar)' },
      { id: 't3', label: 'Test Case 3 — 2020-07-04', inputFilename: 'date.txt', inputContent: '2020-07-04', note: 'Rohan Mehta -> Mehta R.' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

def format_referee(name):
    parts = name.strip().split()
    last = parts[-1]
    initials = [p[0].upper() + "." for p in parts[:-1]]
    return last + " " + " ".join(initials)

conn = None

try:
    with open("date.txt", "r") as f:
        match_date = f.read().strip().split()[0]

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''SELECT r.name
                   FROM matches m
                   JOIN match_referees mr ON m.match_num = mr.match_num
                   JOIN referees r ON mr.referee = r.referee_id
                   WHERE m.match_date = %s
                   ORDER BY r.name''', (match_date,))

    result = cur.fetchall()
    for row in result:
        print(format_referee(row[0]))

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-09',
    code: 'PY-09',
    title: 'Faculty Details, Experience, Grade & Masked Mobile',
    type: 'python',
    database: 'lisdb',
    difficulty: 'Medium',
    tags: ['psycopg2', 'JOIN', 'Date Math', 'Formatting'],
    source: 'Python-PG Set',
    inputFilename: 'building.txt',
    outputFormat: 'name,dept,exp,grade,mob',
    sampleOutput: 'Dr. Subramanian Mahesh,Mechanical Engineering,16 Yrs,Senior Grade,912*****03\nDr. Desai Sunita,Electrical Engineering,12 Yrs,Middle Grade,912*****02',
    extraNote: 'The output may have multiple lines if there are multiple matches. Print one line per match, comma-separated with no extra spaces.',
    prompt: `Write a Python program using \`psycopg2\` to connect to the database (using \`sys.argv[1]\` and \`PGUSER\`, \`PGPASSWORD\`, \`PGHOST\`, \`PGPORT\`), read a filter value from **building.txt**, and print faculty details — one line per match — sorted in ascending order of \`faculty_fname\`.

- Filter by \`departments.department_building\` matching the value from **building.txt**.
- **Formatted faculty name:** \`"Dr. " + faculty_lname\` in Title Case + \`" " + faculty_fname\` in Title Case (e.g., \`"Dr. Sharma Ramesh"\`).
- **Department:** \`departments.department_name\`.
- **Experience:** \`2026 - doj.year\`, formatted as \`{years} Yrs\` (e.g., \`18 Yrs\`).
- **Seniority rank:** \`Senior Grade\` (\`years >= 15\`), \`Middle Grade\` (\`8 <= years < 15\`), or \`Junior Grade\` (\`years < 8\`).
- **Masked mobile number:** first 3 digits + \`*****\` + last 2 digits (e.g., \`987*****10\`).`,
    relevantTables: ['faculty', 'departments'],
    testCases: [
      { id: 't1', label: 'Test Case 1 — Block_1', inputFilename: 'building.txt', inputContent: 'Block_1', note: 'CS & MA (Middle Grade)' },
      { id: 't2', label: 'Test Case 2 — Block_2', inputFilename: 'building.txt', inputContent: 'Block_2', note: 'ME (Senior) & EE (Middle)' },
      { id: 't3', label: 'Test Case 3 — Block_3', inputFilename: 'building.txt', inputContent: 'Block_3', note: 'CE (Middle & Junior)' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

def format_name(fname, lname):
    return f"Dr. {lname.title()} {fname.title()}"

def get_grade(years):
    if years >= 15:
        return "Senior Grade"
    elif years >= 8:
        return "Middle Grade"
    else:
        return "Junior Grade"

def mask_mobile(mobile):
    s = str(int(mobile))
    return s[:3] + "*****" + s[-2:]

conn = None

try:
    with open("building.txt", "r") as f:
        building_input = f.read().strip()

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''SELECT f.faculty_fname,
                          f.faculty_lname,
                          d.department_name,
                          f.doj,
                          f.mobile_no
                   FROM faculty f
                   JOIN departments d ON f.department_code = d.department_code
                   WHERE d.department_building = %s
                   ORDER BY f.faculty_fname ASC''', (building_input,))

    result = cur.fetchall()

    for row in result:
        fname, lname, dept, doj, mobile = row
        name = format_name(fname, lname)
        years = 2026 - doj.year
        exp = f"{years} Yrs"
        grade = get_grade(years)
        mob = mask_mobile(mobile)
        print(f"{name},{dept},{exp},{grade},{mob}")

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-10',
    code: 'PY-10',
    title: 'Prime Jersey Players & Teams',
    type: 'python',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['psycopg2', 'JOIN', 'Prime Check', 'Sorting'],
    source: 'Week 7 Practice',
    outputFormat: 'player_name, team_name',
    sampleOutput: 'Pranav, Amigos\nArjun, All Stars',
    extraNote: 'Order by player name in reverse alphabetical order, then team name in reverse alphabetical order. Separate player name and team name with a comma followed by a single space.',
    prompt: `Write a Python program to print the names of the players and the team of each player for all players whose jersey number is a **prime number**.

- The list must be ordered in **reverse alphabetical order** of player names. If two or more players have the same name, sort further by team name in **reverse alphabetical order**.
- **Output format:** Name of the player, followed by a comma (\`,\`), a single space, and then the team name.

For example, if \`Arjun\` (jersey \`5\`) plays for \`All Stars\` and \`Pranav\` (jersey \`7\`) plays for \`Amigos\`, the output will be:
- \`Pranav, Amigos\`
- \`Arjun, All Stars\``,
    relevantTables: ['players', 'teams'],
    testCases: [
      { id: 't1', label: 'Test Case 1 — Full FLIS Database', inputFilename: 'unused.txt', inputContent: '' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

def is_prime(n):
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True

conn = None

try:
    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''SELECT p.name, t.name, p.jersey_no
                   FROM players p
                   JOIN teams t ON p.team_id = t.team_id
                   ORDER BY p.name DESC, t.name DESC''')

    for p_name, t_name, jersey_no in cur.fetchall():
        if is_prime(int(jersey_no)):
            print(f"{p_name}, {t_name}")

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-11',
    code: 'PY-11',
    title: 'Encoding Team IDs With Shift Cipher',
    type: 'python',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['psycopg2', 'Shift Cipher', 'String Formatting'],
    source: 'Week 7 Practice',
    outputFormat: 'encoded_team_id',
    sampleOutput: 'A7778\nA7779',
    extraNote: 'List team IDs in ascending order before performing the encoding. Print one encoded team ID per line.',
    prompt: `Write a Python program to print an encoding of the IDs of teams whose **home jersey color** is different from their **away jersey color**.

The encoding uses a shift cipher:
- **Alphabet \`α\`:** Let \`pos\` be the 1-based position in the alphabet (\`A\` = 1, \`B\` = 2, ..., \`Z\` = 26). The encoding of \`α\` is the alphabet at position \`(pos + 7) mod 26\` (with \`0\` mapping to \`26\`, i.e., \`Z\`). For example, \`M\` (13) → \`(13 + 7) mod 26 = 20\` → \`T\`.
- **Digit \`β\`:** The encoding of \`β\` is \`(β + 7) mod 10\`. For example, \`3\` → \`(3 + 7) mod 10 = 0\`.
- Sort the IDs in **ascending order** before encoding.
- Print one encoded ID per line.`,
    relevantTables: ['teams'],
    testCases: [
      { id: 't1', label: 'Test Case 1 — Full FLIS Database', inputFilename: 'unused.txt', inputContent: '' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

def encode_id(team_id):
    out = []
    for ch in team_id:
        if ch.isalpha():
            base = ord('A') if ch.isupper() else ord('a')
            pos = (ord(ch) - base + 1 + 7) % 26
            if pos == 0:
                pos = 26
            out.append(chr(base + pos - 1))
        elif ch.isdigit():
            out.append(str((int(ch) + 7) % 10))
        else:
            out.append(ch)
    return "".join(out)

conn = None

try:
    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''SELECT team_id
                   FROM teams
                   WHERE jersey_home_color <> jersey_away_color
                   ORDER BY team_id ASC''')

    for (team_id,) in cur.fetchall():
        print(encode_id(team_id))

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-12',
    code: 'PY-12',
    title: 'Player Jersey Number Lookup',
    type: 'python',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['psycopg2', 'File Input', 'Filtering'],
    source: 'Week 7 Practice',
    inputFilename: 'player.txt',
    outputFormat: 'jersey_no',
    sampleOutput: '10',
    extraNote: 'The output must be only the jersey number with no extra spaces.',
    prompt: `Write a Python program to output the **jersey number** of a given player. The player's name is given in a file named **player.txt** residing in the same folder as the Python program file.

The output must be only the jersey number (e.g., if the jersey number is \`99\`, print \`99\` only, with no spaces).`,
    relevantTables: ['players'],
    testCases: [
      { id: 't1', label: 'Test Case 1 — Shlok', inputFilename: 'player.txt', inputContent: 'Shlok' },
      { id: 't2', label: 'Test Case 2 — Vikram Verma', inputFilename: 'player.txt', inputContent: 'Vikram Verma' },
      { id: 't3', label: 'Test Case 3 — Sunil Sharma', inputFilename: 'player.txt', inputContent: 'Sunil Sharma' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

conn = None

try:
    with open("player.txt", "r") as f:
        player_name = f.read().strip()

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''SELECT jersey_no
                   FROM players
                   WHERE name = %s''', (player_name,))

    row = cur.fetchone()
    if row is not None:
        print(row[0])

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-13',
    code: 'PY-13',
    title: 'Student Roll Number Lookup',
    type: 'python',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['psycopg2', 'File Input', 'Filtering'],
    source: 'Week 7 Practice',
    inputFilename: 'name.txt',
    outputFormat: 'roll_no',
    sampleOutput: 'CS21B001',
    extraNote: 'The output must be only the roll number with no extra spaces.',
    prompt: `Write a Python program to print the **roll number** of a student. The student's first name is given in a file named **name.txt** residing in the same folder as the Python program file.

The output must be only the roll number (e.g., if the student's first name is \`'Vikas'\`, output \`CS01\` only, with no spaces).`,
    relevantTables: ['students'],
    testCases: [
      { id: 't1', label: 'Test Case 1 — Gita', inputFilename: 'name.txt', inputContent: 'Gita' },
      { id: 't2', label: 'Test Case 2 — Aarav', inputFilename: 'name.txt', inputContent: 'Aarav' },
      { id: 't3', label: 'Test Case 3 — Rohan', inputFilename: 'name.txt', inputContent: 'Rohan' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

conn = None

try:
    with open("name.txt", "r") as f:
        student_fname = f.read().strip()

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''SELECT roll_no
                   FROM students
                   WHERE student_fname = %s''', (student_fname,))

    row = cur.fetchone()
    if row is not None:
        print(row[0])

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-14',
    code: 'PY-14',
    title: 'Team Playground Lookup',
    type: 'python',
    database: 'flisdb',
    difficulty: 'Easy',
    tags: ['psycopg2', 'File Input', 'Filtering'],
    source: 'Week 7 Practice',
    inputFilename: 'team.txt',
    outputFormat: 'playground',
    sampleOutput: 'Emirates Stadium',
    extraNote: 'The output must be only the playground name.',
    prompt: `Write a Python program to print the **playground** of a given \`team_id\`. The \`team_id\` is given in a file named **team.txt** residing in the same folder as the Python program file.

- The output must be only the playground name (e.g., if \`team_id\` is \`'T0002'\`, output \`Emirates Stadium\` only).`,
    relevantTables: ['teams'],
    testCases: [
      { id: 't1', label: 'Test Case 1 — T0001', inputFilename: 'team.txt', inputContent: 'T0001' },
      { id: 't2', label: 'Test Case 2 — T0002', inputFilename: 'team.txt', inputContent: 'T0002' },
      { id: 't3', label: 'Test Case 3 — T0005', inputFilename: 'team.txt', inputContent: 'T0005' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

conn = None

try:
    with open("team.txt", "r") as f:
        team_id = f.read().strip()

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''SELECT playground
                   FROM teams
                   WHERE team_id = %s''', (team_id,))

    row = cur.fetchone()
    if row is not None:
        print(row[0])

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-15',
    code: 'PY-15',
    title: 'Student Department & DOB Year Parity',
    type: 'python',
    database: 'lisdb',
    difficulty: 'Easy',
    tags: ['psycopg2', 'JOIN', 'Date Formatting'],
    source: 'Week 7 Practice',
    inputFilename: 'name.txt',
    outputFormat: 'student_fname,department_name,Even|Odd',
    sampleOutput: 'Gita,Computer Science,Even',
    extraNote: 'No extra spaces around commas.',
    prompt: `Write a Python program to print the student's **first name**, corresponding **department name**, and the parity of their birth year: if the year of \`dob\` is even print \`"Even"\`, otherwise print \`"Odd"\`.

The student's first name is given in a file named **name.txt** residing in the same folder as the Python program file.

- For example, if \`'Suman'\` is in \`'Computer Science'\` and born in \`2002\`, output: \`Suman,Computer Science,Even\`
- If \`'Vinod'\` is in \`'Electrical Engineering'\` and born in \`2003\`, output: \`Vinod,Electrical Engineering,Odd\``,
    relevantTables: ['students', 'departments'],
    testCases: [
      { id: 't1', label: 'Test Case 1 — Gita (2002)', inputFilename: 'name.txt', inputContent: 'Gita' },
      { id: 't2', label: 'Test Case 2 — Aarav (2003)', inputFilename: 'name.txt', inputContent: 'Aarav' },
      { id: 't3', label: 'Test Case 3 — Meera (2000)', inputFilename: 'name.txt', inputContent: 'Meera' },
    ],
    referenceSolution: `import psycopg2
import sys
import os

conn = None

try:
    with open("name.txt", "r") as f:
        student_fname = f.read().strip()

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''SELECT s.student_fname, d.department_name, s.dob
                   FROM students s
                   JOIN departments d ON s.department_code = d.department_code
                   WHERE s.student_fname = %s''', (student_fname,))

    row = cur.fetchone()
    if row is not None:
        fname, dept_name, dob = row
        parity = "Even" if dob.year % 2 == 0 else "Odd"
        print(f"{fname},{dept_name},{parity}")

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
  {
    id: 'py-16',
    code: 'PY-16',
    title: 'Computing the Cosine of Host Team Scores',
    type: 'python',
    database: 'flisdb',
    difficulty: 'Medium',
    tags: ['psycopg2', 'SUM', 'LIKE', 'Math'],
    source: 'Week 7 Graded',
    inputFilename: 'parameter.txt',
    outputFormat: 'rounded_cosine',
    sampleOutput: '-0.34',
    extraNote: 'Round the final result to 2 decimal places using round(math.cos(X_deg), 2).',
    prompt: `Write a Python program to find the cosine of a number computed from the database:

- Find the sum \`S\` of scores (\`host_team_score\`) of all host teams satisfying:
  - \`host_team_score > guest_team_score\`
  - The name of the host team starts with the character given in the input file **parameter.txt** (residing in the same folder as your Python program).
- Compute \`X = S * 10\`.
- Compute \`X_deg = X * (pi / 180)\` (following the exact exam formula).
- Using Python's \`math\` library, print \`round(math.cos(X_deg), 2)\`.`,
    relevantTables: ['matches', 'teams'],
    testCases: [
      { id: 't1', label: 'Test Case 1 — A (S = 11)', inputFilename: 'parameter.txt', inputContent: 'A' },
      { id: 't2', label: 'Test Case 2 — R (S = 6)', inputFilename: 'parameter.txt', inputContent: 'R' },
      { id: 't3', label: 'Test Case 3 — T (S = 1)', inputFilename: 'parameter.txt', inputContent: 'T' },
    ],
    referenceSolution: `import psycopg2
import sys
import os
import math

conn = None

try:
    with open("parameter.txt", "r") as f:
        prefix = f.read().strip()

    conn = psycopg2.connect(
        database=sys.argv[1],
        user=os.environ.get('PGUSER'),
        password=os.environ.get('PGPASSWORD'),
        host=os.environ.get('PGHOST'),
        port=os.environ.get('PGPORT')
    )

    cur = conn.cursor()

    cur.execute('''SELECT COALESCE(SUM(m.host_team_score), 0)
                   FROM matches m
                   JOIN teams t ON m.host_team_id = t.team_id
                   WHERE m.host_team_score > m.guest_team_score
                     AND t.name LIKE %s''', (prefix + '%',))

    s = int(cur.fetchone()[0])
    x = s * 10
    x_deg = x * (math.pi / 180)
    print(round(math.cos(x_deg), 2))

    cur.close()

except (Exception, psycopg2.DatabaseError) as error:
    print(error)

finally:
    if conn is not None:
        conn.close()`,
  },
];
