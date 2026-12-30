import type { DatabaseId, DatabaseInfo } from '../types';
import { ECOMMERCE_TABLES, FLIS_TABLES, LIS_TABLES, UNIVERSITY_TABLES } from './schemas';

export const FLIS_SQL = `
CREATE TABLE teams (
    team_id varchar(10) PRIMARY KEY,
    name varchar(80) NOT NULL,
    city varchar(80) NOT NULL,
    playground varchar(80) NOT NULL,
    jersey_home_color varchar(80) NOT NULL,
    jersey_away_color varchar(80) NOT NULL
);

CREATE TABLE players (
    player_id varchar(10) PRIMARY KEY,
    name varchar(80) NOT NULL,
    dob date NOT NULL,
    jersey_no integer NOT NULL,
    team_id varchar(10) REFERENCES teams(team_id)
);

CREATE TABLE managers (
    mgr_id varchar(10) PRIMARY KEY,
    name varchar(80) NOT NULL,
    dob date NOT NULL,
    team_id varchar(10) REFERENCES teams(team_id),
    since date NOT NULL
);

CREATE TABLE referees (
    referee_id varchar(10) PRIMARY KEY,
    name varchar(80) NOT NULL,
    dob date NOT NULL
);

CREATE TABLE matches (
    match_num varchar(10) PRIMARY KEY,
    match_date date NOT NULL,
    host_team_id varchar(10) REFERENCES teams(team_id),
    guest_team_id varchar(10) REFERENCES teams(team_id),
    host_team_score integer NOT NULL,
    guest_team_score integer NOT NULL
);

CREATE TABLE match_referees (
    match_num varchar(10) PRIMARY KEY REFERENCES matches(match_num),
    referee varchar(10) REFERENCES referees(referee_id),
    assistant_referee_1 varchar(10) REFERENCES referees(referee_id),
    assistant_referee_2 varchar(10) REFERENCES referees(referee_id),
    fourth_referee varchar(10) REFERENCES referees(referee_id)
);

INSERT INTO teams VALUES
('T0001', 'Amigos', 'Mumbai', 'Wankhede Stadium', 'Yellow', 'Black'),
('T0002', 'All Stars', 'Mumbai', 'Emirates Stadium', 'Blue', 'White'),
('T0003', 'Rainbow', 'Bangalore', 'Chinnaswamy Stadium', 'Orange', 'Blue'),
('T0004', 'Arawali', 'Jaipur', 'Sawai Mansingh Stadium', 'Yellow', 'Red'),
('T0005', 'Thunder', 'Kolkata', 'Salt Lake Stadium', 'Red', 'Gold'),
('T0006', 'Royal Strikers', 'Mumbai', 'DY Patil Stadium', 'Green', 'White'),
('T0007', 'Blue Sharks', 'Bangalore', 'Kanteerava Stadium', 'Violet', 'Silver'),
('T0008', 'Deccan United', 'Kolkata', 'Eden Gardens', 'Maroon', 'White'),
('T0009', 'Black Eagles', 'Chennai', 'Nehru Stadium', 'Black', 'Pink');

INSERT INTO managers VALUES
('MG001', 'Ravi Kumar', '1978-03-14', 'T0001', '2019-06-15'),
('MG002', 'Suresh Menon', '1975-11-22', 'T0002', '2020-01-10'),
('MG003', 'Anil Deshmukh', '1980-07-08', 'T0003', '2018-04-01'),
('MG004', 'Vikram Rathore', '1972-09-30', 'T0004', '2019-11-20'),
('MG005', 'Deepak Joshi', '1982-02-17', 'T0005', '2020-08-05'),
('MG006', 'Karan Malhotra', '1979-12-03', 'T0006', '2021-03-12'),
('MG007', 'Manoj Nair', '1976-05-25', 'T0007', '2017-09-01'),
('MG008', 'Prakash Iyer', '1981-01-19', 'T0008', '2022-02-14'),
('MG009', 'Harish Rao', '1977-04-09', 'T0009', '2022-05-01');

INSERT INTO players VALUES
('P0001', 'Shlok', '1998-05-12', 10, 'T0001'),
('P0002', 'Vikram Verma', '1996-08-21', 14, 'T0001'),
('P0003', 'Sachin', '1997-02-14', 26, 'T0001'),
('P0004', 'Arjun Mehta', '1999-11-03', 49, 'T0001'),
('P0005', 'Rohit Nair', '1995-07-19', 7, 'T0001'),

('P0006', 'Sunil Sharma', '1989-04-12', 11, 'T0002'),
('P0007', 'Sanjay Kapoor', '1994-09-25', 16, 'T0002'),
('P0008', 'Varun Rao', '1997-12-08', 22, 'T0002'),
('P0009', 'Sohan', '2000-01-17', 59, 'T0002'),

('P0010', 'Siddharth Rao', '1995-03-29', 9, 'T0003'),
('P0011', 'Nikhil Das', '1998-06-11', 14, 'T0003'),
('P0012', 'Vijay Singh', '1996-10-04', 33, 'T0003'),
('P0013', 'Aditya Bose', '1999-02-27', 5, 'T0003'),

('P0014', 'Rajesh Kumar', '1994-07-15', 16, 'T0004'),
('P0015', 'Simon', '1998-04-06', 49, 'T0004'),
('P0016', 'Pranav Gill', '1997-11-23', 18, 'T0004'),

('P0017', 'Devansh Patel', '1993-08-19', 27, 'T0005'),
('P0018', 'Kunal Sen', '1996-05-02', 59, 'T0005'),
('P0019', 'Aarav Gupta', '2002-09-14', 12, 'T0005'),
('P0020', 'Suresh Patel', '1995-12-30', 8, 'T0005'),

('P0021', 'Vihaan Roy', '1998-03-08', 15, 'T0006'),
('P0022', 'Rohan Kulkarni', '1996-07-22', 21, 'T0006'),
('P0023', 'Kabir Shah', '1997-10-16', 14, 'T0006'),

('P0024', 'Samir Khan', '1994-06-09', 19, 'T0007'),
('P0025', 'Tarun Menon', '1999-01-25', 31, 'T0007'),
('P0026', 'Vivek Iyer', '1995-11-11', 2, 'T0007'),

('P0027', 'Ishaan Verma', '1996-04-18', 24, 'T0008'),
('P0028', 'Sagar More', '1997-08-07', 42, 'T0008'),
('P0029', 'Harsh Tiwari', '1998-09-29', 6, 'T0008'),

('P0030', 'Raghav Iyer', '1996-02-11', 28, 'T0009'),
('P0031', 'Karthik Nair', '1997-08-19', 35, 'T0009');

INSERT INTO referees VALUES
('R0001', 'Kennedy Sapam', '1979-05-14'),
('R0002', 'Asit Kumar Sarkar', '1976-08-20'),
('R0003', 'Rohan Mehta', '1982-11-03'),
('R0004', 'Senthil Nathan', '1980-02-28'),
('R0005', 'Ajit Singh', '1981-07-17'),
('R0006', 'Vinay Kumar', '1978-12-09'),
('R0007', 'Deepak Verma', '1983-04-22'),
('R0008', 'Madan Mohan', '1977-09-15');

INSERT INTO matches VALUES
('M0001', '2020-05-19', 'T0001', 'T0003', 2, 1),
('M0002', '2020-05-19', 'T0002', 'T0004', 0, 2),
('M0003', '2020-06-12', 'T0003', 'T0005', 3, 3),
('M0004', '2020-06-18', 'T0004', 'T0001', 5, 1),
('M0005', '2020-07-04', 'T0002', 'T0006', 4, 2),
('M0006', '2020-07-15', 'T0005', 'T0007', 1, 0),
('M0007', '2020-08-01', 'T0006', 'T0008', 6, 2),
('M0008', '2020-08-19', 'T0002', 'T0005', 2, 2),
('M0009', '2020-05-21', 'T0009', 'T0001', 1, 3);

INSERT INTO match_referees VALUES
('M0001', 'R0001', 'R0002', 'R0003', 'R0004'),
('M0002', 'R0005', 'R0003', 'R0006', 'R0007'),
('M0003', 'R0002', 'R0004', 'R0007', 'R0008'),
('M0004', 'R0006', 'R0001', 'R0005', 'R0003'),
('M0005', 'R0003', 'R0007', 'R0008', 'R0001'),
('M0006', 'R0007', 'R0006', 'R0002', 'R0005'),
('M0007', 'R0004', 'R0008', 'R0001', 'R0002'),
('M0008', 'R0008', 'R0005', 'R0004', 'R0006'),
('M0009', 'R0004', 'R0002', 'R0006', 'R0008');
`;

export const LIS_SQL = `
CREATE TABLE departments (
    department_code varchar(4) PRIMARY KEY,
    department_name varchar(80) NOT NULL,
    department_building varchar(80) NOT NULL
);

CREATE TABLE students (
    student_fname varchar(80) NOT NULL,
    student_lname varchar(80) NOT NULL,
    roll_no varchar(20) PRIMARY KEY,
    department_code varchar(4) REFERENCES departments(department_code),
    gender varchar(1) NOT NULL,
    dob date NOT NULL,
    degree varchar(80) NOT NULL,
    mobile_no numeric(10) NOT NULL
);

CREATE TABLE faculty (
    faculty_fname varchar(80) NOT NULL,
    faculty_lname varchar(80) NOT NULL,
    id varchar(20) PRIMARY KEY,
    department_code varchar(4) REFERENCES departments(department_code),
    gender varchar(1) NOT NULL,
    doj date NOT NULL,
    mobile_no numeric(10) NOT NULL
);

CREATE TABLE staff (
    staff_fname varchar(80) NOT NULL,
    staff_lname varchar(80) NOT NULL,
    id varchar(20) PRIMARY KEY,
    gender varchar(1) NOT NULL,
    doj date NOT NULL,
    mobile_no numeric(10) NOT NULL
);

CREATE TABLE quota (
    member_type varchar(2) PRIMARY KEY,
    max_books int NOT NULL,
    max_duration int NOT NULL
);

CREATE TABLE members (
    member_no varchar(20) PRIMARY KEY,
    member_class varchar(20) NOT NULL,
    member_type varchar(2) REFERENCES quota(member_type),
    roll_no varchar(20) REFERENCES students(roll_no),
    id varchar(20) REFERENCES faculty(id)
);

CREATE TABLE book_catalogue (
    isbn_no varchar(13) PRIMARY KEY,
    title varchar(256) NOT NULL,
    publisher varchar(80) NOT NULL,
    year int NOT NULL
);

CREATE TABLE book_authors (
    isbn_no varchar(13) REFERENCES book_catalogue(isbn_no),
    author_fname varchar(80) NOT NULL,
    author_lname varchar(80) NOT NULL,
    PRIMARY KEY (isbn_no, author_fname, author_lname)
);

CREATE TABLE book_copies (
    isbn_no varchar(13) REFERENCES book_catalogue(isbn_no),
    accession_no varchar(20) PRIMARY KEY
);

CREATE TABLE book_issue (
    member_no varchar(20) REFERENCES members(member_no),
    accession_no varchar(20) REFERENCES book_copies(accession_no),
    doi date NOT NULL,
    PRIMARY KEY (member_no, accession_no)
);

INSERT INTO departments VALUES
('CS', 'Computer Science', 'Block_1'),
('MA', 'Mathematics', 'Block_1'),
('EE', 'Electrical Engineering', 'Block_2'),
('ME', 'Mechanical Engineering', 'Block_2'),
('CE', 'Civil Engineering', 'Block_3');

INSERT INTO students VALUES
('Gita', 'Das', 'CS21B001', 'CS', 'F', '2002-05-14', 'B.Tech', 9876543210),
('Aarav', 'Nair', 'CS21B002', 'CS', 'M', '2003-05-19', 'B.Tech', 9876543211),
('Ananya', 'Rao', 'CS22M003', 'CS', 'F', '2001-08-22', 'M.Tech', 9876543212),
('Rohan', 'Patel', 'EE21B004', 'EE', 'M', '2002-05-27', 'B.Tech', 9876543213),
('Priya', 'Menon', 'EE22B005', 'EE', 'F', '2003-04-12', 'B.Tech', 9876543214),
('Vikram', 'Joshi', 'ME21B006', 'ME', 'M', '2003-05-08', 'B.Tech', 9876543215),
('Meera', 'Iyer', 'ME22M007', 'ME', 'F', '2000-11-30', 'M.Tech', 9876543216),
('Kiran', 'Verma', 'MA20R008', 'MA', 'M', '1997-02-15', 'Ph.D', 9876543217),
('Divya', 'Sharma', 'MA20R009', 'MA', 'F', '1998-09-09', 'Ph.D', 9876543218),
('Siddharth', 'Bose', 'CS20R010', 'CS', 'M', '1996-06-21', 'Ph.D', 9876543219),
('Sneha', 'Kulkarni', 'CE23B011', 'CE', 'F', '2004-01-18', 'B.Tech', 9876543220),
('Nikhil', 'Gupta', 'EE23B012', 'EE', 'M', '2003-07-04', 'B.Tech', 9876543221),
('Kavya', 'Reddy', 'CS23B013', 'CS', 'F', '2003-02-09', 'B.Tech', 9876543222),
('Arjun', 'Rao', 'ME23B014', 'ME', 'M', '2003-09-12', 'B.Tech', 9876543223);

INSERT INTO faculty VALUES
('Rajesh', 'Kumar', 'F001', 'CS', 'M', '2012-07-01', 9123456701),
('Sunita', 'Desai', 'F002', 'EE', 'F', '2014-01-15', 9123456702),
('Mahesh', 'Subramanian', 'F003', 'ME', 'M', '2010-08-20', 9123456703),
('Neha', 'Kapoor', 'F004', 'MA', 'F', '2016-06-10', 9123456704),
('Amit', 'Chatterjee', 'F005', 'CE', 'M', '2018-03-05', 9123456705),
('Priya', 'Sharma', 'F006', 'CE', 'F', '2021-09-15', 9876543299);

INSERT INTO staff VALUES
('Ramesh', 'Babu', 'S001', 'M', '2011-04-12', 9000011101),
('Lakshmi', 'Narayanan', 'S002', 'F', '2013-09-25', 9000011102),
('Suresh', 'Yadav', 'S003', 'M', '2017-02-18', 9000011103);

INSERT INTO quota VALUES
('UG', 3, 14),
('PG', 5, 30),
('RS', 8, 60),
('FC', 10, 90);

INSERT INTO members VALUES
('M001', 'Student', 'UG', 'CS21B001', NULL),
('M002', 'Student', 'UG', 'CS21B002', NULL),
('M003', 'Student', 'PG', 'CS22M003', NULL),
('M004', 'Student', 'UG', 'EE21B004', NULL),
('M005', 'Student', 'UG', 'EE22B005', NULL),
('M006', 'Student', 'UG', 'ME21B006', NULL),
('M007', 'Student', 'PG', 'ME22M007', NULL),
('M008', 'Student', 'RS', 'MA20R008', NULL),
('M009', 'Student', 'RS', 'MA20R009', NULL),
('M010', 'Student', 'RS', 'CS20R010', NULL),
('M011', 'Student', 'UG', 'CE23B011', NULL),
('M012', 'Faculty', 'FC', NULL, 'F001'),
('M013', 'Faculty', 'FC', NULL, 'F002'),
('M014', 'Faculty', 'FC', NULL, 'F003'),
('M015', 'Faculty', 'FC', NULL, 'F004');

INSERT INTO book_catalogue VALUES
('9789352921171', 'Learning with Python', 'Dreamtech Press', 2015),
('9789351343202', 'Java 8 Programming Black Book', 'Wiley India', 2015),
('9789353333380', 'Data Science Handbook', 'O Reilly', 2020),
('9780070681880', 'Computer Science Basics', 'McGraw Hill', 2010),
('9780131103627', 'Programming in C', 'Prentice Hall', 2010),
('9788120348905', 'Database System Concepts', 'PHI Learning', 2017),
('9789389845123', 'Science of Algorithms', 'MIT Press', 2020),
('9789354567890', 'Operating Systems Guide', 'Pearson', 2022),
('9789356789012', 'Distributed Systems Design', 'Springer', 2023),
('9789359876543', 'Modern Cloud Architecture', 'Packt', 2020),
('9789351112223', 'Linear Algebra Done Right', 'Springer', 2017),
('9789354445556', 'Machine Learning Foundations', 'Cambridge Press', 2025),
('9789350001112', 'SQL Made Easy', 'TechPress', 2019),
('9789350002229', 'Easy Python Guide', 'CodeBooks', 2021);

INSERT INTO book_authors VALUES
('9789352921171', 'Allen', 'Downey'),
('9789351343202', 'D', 'T'),
('9789353333380', 'Jake', 'VanderPlas'),
('9780070681880', 'E', 'Balagurusamy'),
('9780131103627', 'Brian', 'Kernighan'),
('9788120348905', 'A', 'Silberschatz'),
('9789389845123', 'K', 'Narasimha'),
('9789354567890', 'Peter', 'Galvin'),
('9789356789012', 'Martin', 'Kleppmann'),
('9789359876543', 'Sam', 'Newman'),
('9789351112223', 'Sheldon', 'Axler'),
('9789354445556', 'Trevor', 'Hastie'),
('9789350001112', 'Sanjay', 'Verma'),
('9789350002229', 'Meenakshi', 'Iyer');

INSERT INTO book_copies VALUES
('9789352921171', 'ACC101'),
('9789352921171', 'ACC102'),
('9789352921171', 'ACC103'),
('9789351343202', 'ACC104'),
('9789353333380', 'ACC105'),
('9789353333380', 'ACC106'),
('9780070681880', 'ACC107'),
('9780131103627', 'ACC108'),
('9788120348905', 'ACC109'),
('9789389845123', 'ACC110'),
('9789354567890', 'ACC111'),
('9789356789012', 'ACC112'),
('9789356789012', 'ACC113'),
('9789359876543', 'ACC114'),
('9789351112223', 'ACC115'),
('9789354445556', 'ACC116'),
('9789350001112', 'ACC117'),
('9789350001112', 'ACC118'),
('9789350002229', 'ACC119'),
('9789350002229', 'ACC120'),
('9789350002229', 'ACC121');

INSERT INTO book_issue VALUES
('M001', 'ACC101', '2021-04-10'),
('M001', 'ACC105', '2021-06-15'),
('M001', 'ACC108', '2021-09-01'),
('M002', 'ACC102', '2021-04-10'),
('M002', 'ACC111', '2021-08-22'),
('M002', 'ACC104', '2022-01-14'),
('M003', 'ACC103', '2021-05-03'),
('M003', 'ACC112', '2021-10-12'),
('M003', 'ACC114', '2022-02-08'),
('M004', 'ACC107', '2021-03-20'),
('M005', 'ACC110', '2021-07-08'),
('M005', 'ACC106', '2021-11-19'),
('M006', 'ACC109', '2021-05-25'),
('M007', 'ACC113', '2022-03-01'),
('M007', 'ACC116', '2022-04-18'),
('M008', 'ACC115', '2021-06-30'),
('M012', 'ACC101', '2021-07-05'),
('M012', 'ACC104', '2021-07-24'),
('M013', 'ACC105', '2021-07-18'),
('M014', 'ACC107', '2021-08-11');
`;

export const UNIVERSITY_SQL = `
CREATE TABLE classroom (
    building varchar(15) NOT NULL,
    room_number varchar(7) NOT NULL,
    capacity numeric(4,0),
    PRIMARY KEY (building, room_number)
);

CREATE TABLE department (
    dept_name varchar(20) PRIMARY KEY,
    building varchar(15),
    budget numeric(12,2) CHECK (budget > 0)
);

CREATE TABLE course (
    course_id varchar(8) PRIMARY KEY,
    title varchar(50),
    dept_name varchar(20) REFERENCES department(dept_name),
    credits numeric(2,0) CHECK (credits > 0)
);

CREATE TABLE instructor (
    id varchar(5) PRIMARY KEY,
    name varchar(20) NOT NULL,
    dept_name varchar(20) REFERENCES department(dept_name),
    salary numeric(8,2) CHECK (salary > 29000)
);

CREATE TABLE time_slot (
    time_slot_id varchar(4) NOT NULL,
    day varchar(1) NOT NULL,
    start_time varchar(5) NOT NULL,
    end_time varchar(5),
    PRIMARY KEY (time_slot_id, day, start_time)
);

CREATE TABLE section (
    course_id varchar(8) REFERENCES course(course_id),
    sec_id varchar(8) NOT NULL,
    semester varchar(6) CHECK (semester IN ('Fall', 'Winter', 'Spring', 'Summer')),
    year numeric(4,0) CHECK (year > 1701 AND year < 2100),
    building varchar(15),
    room_number varchar(7),
    time_slot_id varchar(4),
    PRIMARY KEY (course_id, sec_id, semester, year),
    FOREIGN KEY (building, room_number) REFERENCES classroom(building, room_number)
);

CREATE TABLE teaches (
    id varchar(5) REFERENCES instructor(id),
    course_id varchar(8),
    sec_id varchar(8),
    semester varchar(6),
    year numeric(4,0),
    PRIMARY KEY (id, course_id, sec_id, semester, year),
    FOREIGN KEY (course_id, sec_id, semester, year) REFERENCES section(course_id, sec_id, semester, year)
);

CREATE TABLE student (
    id varchar(5) PRIMARY KEY,
    name varchar(20) NOT NULL,
    dept_name varchar(20) REFERENCES department(dept_name),
    tot_cred numeric(3,0) CHECK (tot_cred >= 0)
);

CREATE TABLE takes (
    id varchar(5) REFERENCES student(id),
    course_id varchar(8),
    sec_id varchar(8),
    semester varchar(6),
    year numeric(4,0),
    grade varchar(2),
    PRIMARY KEY (id, course_id, sec_id, semester, year),
    FOREIGN KEY (course_id, sec_id, semester, year) REFERENCES section(course_id, sec_id, semester, year)
);

CREATE TABLE advisor (
    s_id varchar(5) PRIMARY KEY REFERENCES student(id),
    i_id varchar(5) REFERENCES instructor(id)
);

CREATE TABLE prereq (
    course_id varchar(8) REFERENCES course(course_id),
    prereq_id varchar(8) REFERENCES course(course_id),
    PRIMARY KEY (course_id, prereq_id)
);

INSERT INTO classroom VALUES
('Packard', '101', 500),
('Painter', '514', 10),
('Taylor', '3128', 70),
('Watson', '100', 30),
('Watson', '120', 50);

INSERT INTO department VALUES
('Comp. Sci.', 'Taylor', 100000),
('Finance', 'Painter', 120000),
('Physics', 'Watson', 70000),
('History', 'Painter', 50000),
('Music', 'Packard', 80000),
('Accounting', 'Packard', 95000),
('Psychology', 'Watson', 85000);

INSERT INTO course VALUES
('CS-101', 'Intro. to Computer Science', 'Comp. Sci.', 4),
('CS-190', 'Game Design', 'Comp. Sci.', 4),
('CS-315', 'Robotics', 'Comp. Sci.', 3),
('CS-319', 'Image Processing', 'Comp. Sci.', 3),
('CS-347', 'Database System Concepts', 'Comp. Sci.', 3),
('FIN-201', 'Investment Banking', 'Finance', 3),
('HIS-351', 'World History', 'History', 3),
('MU-199', 'Music Video Production', 'Music', 3),
('PHY-101', 'Physical Principles', 'Physics', 4),
('ACC-101', 'Financial Accounting', 'Accounting', 3),
('PSY-101', 'Cognitive Psychology', 'Psychology', 3);

INSERT INTO instructor VALUES
('10101', 'Srinivasan', 'Comp. Sci.', 85000),
('45565', 'Katz', 'Comp. Sci.', 92000),
('83821', 'Brandt', 'Comp. Sci.', 92000),
('12121', 'Wu', 'Finance', 90000),
('76543', 'Singh', 'Finance', 80000),
('22222', 'Einstein', 'Physics', 70000),
('33456', 'Gold', 'Physics', 66000),
('32343', 'El Said', 'History', 60000),
('58583', 'Califieri', 'History', 64000),
('15151', 'Mozart', 'Music', 45000),
('91001', 'Adams', 'Accounting', 58000),
('91002', 'Baker', 'Accounting', 65000),
('91003', 'Clark', 'Accounting', 74000),
('92001', 'Freud', 'Psychology', 62000),
('92002', 'Jung', 'Psychology', 68000);

INSERT INTO time_slot VALUES
('A', 'M', '08:00', '08:50'),
('A', 'W', '08:00', '08:50'),
('B', 'M', '09:00', '09:50'),
('B', 'W', '09:00', '09:50'),
('C', 'W', '11:00', '11:50'),
('D', 'T', '10:30', '11:45'),
('E', 'W', '14:00', '15:15');

INSERT INTO section VALUES
('CS-101', '1', 'Fall', 2005, 'Packard', '101', 'A'),
('CS-101', '1', 'Spring', 2006, 'Packard', '101', 'B'),
('CS-190', '1', 'Spring', 2007, 'Taylor', '3128', 'C'),
('CS-315', '1', 'Fall', 2006, 'Watson', '120', 'A'),
('CS-315', '1', 'Spring', 2008, 'Watson', '120', 'B'),
('CS-319', '1', 'Spring', 2009, 'Watson', '100', 'D'),
('CS-347', '1', 'Fall', 2007, 'Taylor', '3128', 'C'),
('FIN-201', '1', 'Fall', 2008, 'Painter', '514', 'E'),
('HIS-351', '1', 'Fall', 2004, 'Painter', '514', 'D'),
('MU-199', '1', 'Spring', 2010, 'Packard', '101', 'D'),
('PHY-101', '1', 'Fall', 2005, 'Watson', '100', 'A'),
('PHY-101', '1', 'Spring', 2007, 'Watson', '100', 'E'),
('ACC-101', '1', 'Fall', 2008, 'Packard', '101', 'C'),
('PSY-101', '1', 'Spring', 2008, 'Watson', '120', 'D');

INSERT INTO teaches VALUES
('10101', 'CS-101', '1', 'Fall', 2005),
('10101', 'CS-101', '1', 'Spring', 2006),
('10101', 'CS-347', '1', 'Fall', 2007),
('45565', 'CS-190', '1', 'Spring', 2007),
('45565', 'CS-315', '1', 'Fall', 2006),
('45565', 'CS-315', '1', 'Spring', 2008),
('83821', 'CS-319', '1', 'Spring', 2009),
('12121', 'FIN-201', '1', 'Fall', 2008),
('22222', 'PHY-101', '1', 'Fall', 2005),
('33456', 'PHY-101', '1', 'Spring', 2007),
('32343', 'HIS-351', '1', 'Fall', 2004),
('15151', 'MU-199', '1', 'Spring', 2010),
('91003', 'ACC-101', '1', 'Fall', 2008),
('92002', 'PSY-101', '1', 'Spring', 2008);

INSERT INTO student VALUES
('00128', 'Zhang', 'Comp. Sci.', 102),
('12345', 'Shankar', 'Comp. Sci.', 32),
('19991', 'Brandt', 'History', 80),
('23121', 'Chavez', 'Finance', 110),
('44553', 'Peltier', 'Physics', 56),
('45678', 'Levy', 'Physics', 46),
('54321', 'Williams', 'Comp. Sci.', 54),
('55739', 'Sanchez', 'Music', 38),
('70557', 'Snow', 'Accounting', 28),
('76543', 'Brown', 'Psychology', 58);

INSERT INTO takes VALUES
('00128', 'CS-101', '1', 'Fall', 2005, 'A'),
('00128', 'CS-347', '1', 'Fall', 2007, 'A-'),
('12345', 'CS-101', '1', 'Spring', 2006, 'C'),
('12345', 'CS-190', '1', 'Spring', 2007, 'A'),
('12345', 'CS-315', '1', 'Fall', 2006, 'A'),
('19991', 'HIS-351', '1', 'Fall', 2004, 'B'),
('23121', 'FIN-201', '1', 'Fall', 2008, 'C+'),
('44553', 'PHY-101', '1', 'Fall', 2005, 'B-'),
('45678', 'CS-101', '1', 'Fall', 2005, 'F'),
('45678', 'PHY-101', '1', 'Spring', 2007, 'B+'),
('54321', 'CS-315', '1', 'Spring', 2008, 'A-'),
('54321', 'CS-319', '1', 'Spring', 2009, 'B'),
('55739', 'MU-199', '1', 'Spring', 2010, 'A-'),
('70557', 'ACC-101', '1', 'Fall', 2008, 'A'),
('76543', 'PSY-101', '1', 'Spring', 2008, 'B+'),
('76543', 'CS-101', '1', 'Fall', 2005, 'A');

INSERT INTO advisor VALUES
('00128', '10101'),
('12345', '45565'),
('19991', '32343'),
('23121', '12121'),
('44553', '22222'),
('45678', '33456'),
('54321', '83821'),
('55739', '15151'),
('70557', '91003'),
('76543', '92002');

INSERT INTO prereq VALUES
('CS-190', 'CS-101'),
('CS-315', 'CS-101'),
('CS-319', 'CS-101'),
('CS-347', 'CS-101');
`;

export const ECOMMERCE_SQL = `
CREATE TABLE users (
    user_id varchar(20) PRIMARY KEY,
    user_name varchar(255) NOT NULL,
    email varchar(255) NOT NULL,
    mobile_no varchar(20) NOT NULL,
    billing_address varchar(255) NOT NULL
);

CREATE TABLE address (
    user_id varchar(20) PRIMARY KEY REFERENCES users(user_id),
    street_address varchar(255) NOT NULL,
    city varchar(255) NOT NULL,
    state varchar(255) NOT NULL,
    pin_code integer NOT NULL,
    country varchar(255) NOT NULL
);

CREATE TABLE categories (
    category_id varchar(20) PRIMARY KEY,
    category_name varchar(255) NOT NULL
);

CREATE TABLE product (
    product_id varchar(25) PRIMARY KEY,
    category_id varchar(20) REFERENCES categories(category_id),
    product_name varchar(255) NOT NULL,
    price integer NOT NULL,
    quantity integer NOT NULL
);

CREATE TABLE orders (
    order_id varchar(20) PRIMARY KEY,
    product_id varchar(20) REFERENCES product(product_id),
    user_id varchar(20) REFERENCES users(user_id),
    quantity integer NOT NULL,
    date_ordered date NOT NULL
);

CREATE TABLE payment (
    payment_id varchar(20) PRIMARY KEY,
    user_id varchar(20) REFERENCES users(user_id),
    order_id varchar(20) REFERENCES orders(order_id),
    payment_date date NOT NULL,
    amount float NOT NULL,
    payment_method varchar(255) NOT NULL
);

CREATE TABLE reviews (
    review_id varchar(20) PRIMARY KEY,
    product_id varchar(20) REFERENCES product(product_id),
    user_id varchar(20) REFERENCES users(user_id),
    rating integer NOT NULL
);

INSERT INTO users VALUES
('U001', 'Aarav Sharma', 'aarav@example.com', '9876500001', '12 MG Road, Mumbai'),
('U002', 'Priya Nair', 'priya@example.com', '9876500002', '44 Indiranagar, Bangalore'),
('U003', 'Rohan Verma', 'rohan@example.com', '9876500003', '88 Park Street, Kolkata'),
('U004', 'Meera Iyer', 'meera@example.com', '9876500004', '19 Anna Salai, Chennai'),
('U005', 'Kabir Patel', 'kabir@example.com', '9876500005', '7 SG Highway, Ahmedabad'),
('U006', 'Ananya Rao', 'ananya@example.com', '9876500006', '53 Banjara Hills, Hyderabad');

INSERT INTO address VALUES
('U001', '12 MG Road', 'Mumbai', 'Maharashtra', 400001, 'India'),
('U002', '44 Indiranagar', 'Bangalore', 'Karnataka', 560038, 'India'),
('U003', '88 Park Street', 'Kolkata', 'West Bengal', 700016, 'India'),
('U004', '19 Anna Salai', 'Chennai', 'Tamil Nadu', 600002, 'India'),
('U005', '7 SG Highway', 'Ahmedabad', 'Gujarat', 380015, 'India'),
('U006', '53 Banjara Hills', 'Hyderabad', 'Telangana', 500034, 'India');

INSERT INTO categories VALUES
('C001', 'Electronics'),
('C002', 'Clothing'),
('C003', 'Home Kitchen'),
('C004', 'Books');

INSERT INTO product VALUES
('PR001', 'C001', 'Smart Watch', 4999, 50),
('PR002', 'C001', 'Wireless Earbuds', 2499, 80),
('PR003', 'C001', 'Mechanical Keyboard', 3999, 30),
('PR004', 'C002', 'Running Shoes', 3200, 60),
('PR005', 'C002', 'Denim Jacket', 2800, 40),
('PR006', 'C002', 'Cotton Tshirt', 799, 100),
('PR007', 'C003', 'Coffee Maker', 4500, 25),
('PR008', 'C003', 'Steel Kettle', 1299, 70),
('PR009', 'C004', 'Database Systems', 699, 90),
('PR010', 'C004', 'Python Guide', 599, 120);

INSERT INTO orders VALUES
('O001', 'PR001', 'U001', 2, '2024-01-10'),
('O002', 'PR001', 'U002', 3, '2024-01-15'),
('O003', 'PR002', 'U003', 4, '2024-02-01'),
('O004', 'PR003', 'U004', 1, '2024-02-12'),
('O005', 'PR004', 'U001', 2, '2024-02-20'),
('O006', 'PR004', 'U005', 3, '2024-03-05'),
('O007', 'PR005', 'U002', 1, '2024-03-10'),
('O008', 'PR006', 'U006', 5, '2024-03-18'),
('O009', 'PR007', 'U003', 1, '2024-04-02'),
('O010', 'PR008', 'U004', 4, '2024-04-09'),
('O011', 'PR009', 'U005', 2, '2024-04-14'),
('O012', 'PR010', 'U006', 6, '2024-04-20');

INSERT INTO payment VALUES
('PAY001', 'U001', 'O001', '2024-01-10', 9998.0, 'UPI'),
('PAY002', 'U002', 'O002', '2024-01-15', 14997.0, 'Card'),
('PAY003', 'U003', 'O003', '2024-02-01', 9996.0, 'UPI'),
('PAY004', 'U004', 'O004', '2024-02-12', 3999.0, 'NetBanking'),
('PAY005', 'U001', 'O005', '2024-02-20', 6400.0, 'Card'),
('PAY006', 'U005', 'O006', '2024-03-05', 9600.0, 'UPI'),
('PAY007', 'U002', 'O007', '2024-03-10', 2800.0, 'Card'),
('PAY008', 'U006', 'O008', '2024-03-18', 3995.0, 'UPI'),
('PAY009', 'U003', 'O009', '2024-04-02', 4500.0, 'NetBanking'),
('PAY010', 'U004', 'O010', '2024-04-09', 5196.0, 'UPI'),
('PAY011', 'U005', 'O011', '2024-04-14', 1398.0, 'Card'),
('PAY012', 'U006', 'O012', '2024-04-20', 3594.0, 'UPI');

INSERT INTO reviews VALUES
('RV001', 'PR001', 'U001', 5),
('RV002', 'PR002', 'U003', 4),
('RV003', 'PR003', 'U004', 3),
('RV004', 'PR004', 'U005', 5),
('RV005', 'PR005', 'U002', 2),
('RV006', 'PR006', 'U006', 4),
('RV007', 'PR007', 'U003', 5),
('RV008', 'PR008', 'U004', 3),
('RV009', 'PR009', 'U005', 5),
('RV010', 'PR010', 'U006', 4);
`;

export const DATABASES: Record<DatabaseId, DatabaseInfo> = {
  flisdb: {
    id: 'flisdb',
    label: 'FLIS (Football League)',
    shortLabel: 'FLIS',
    description: 'Teams, players, managers, referees, matches, and match officials.',
    accent: 'text-neutral-900 bg-neutral-100 border-neutral-300',
    tables: FLIS_TABLES,
    sql: FLIS_SQL,
  },
  lisdb: {
    id: 'lisdb',
    label: 'LIS (Library System)',
    shortLabel: 'LIS',
    description: 'Departments, students, faculty, staff, library members, books, copies, and issues.',
    accent: 'text-neutral-900 bg-neutral-100 border-neutral-300',
    tables: LIS_TABLES,
    sql: LIS_SQL,
  },
  universitydb: {
    id: 'universitydb',
    label: 'University Schema',
    shortLabel: 'University',
    description: 'Classrooms, departments, courses, instructors, sections, students, takes, and prereqs.',
    accent: 'text-neutral-900 bg-neutral-100 border-neutral-300',
    tables: UNIVERSITY_TABLES,
    sql: UNIVERSITY_SQL,
  },
  ecommercedb: {
    id: 'ecommercedb',
    label: 'E-Commerce Schema',
    shortLabel: 'E-Commerce',
    description: 'Users, addresses, categories, products, orders, payments, and reviews.',
    accent: 'text-neutral-900 bg-neutral-100 border-neutral-300',
    tables: ECOMMERCE_TABLES,
    sql: ECOMMERCE_SQL,
  },
};

export const DATABASE_LIST: DatabaseInfo[] = Object.values(DATABASES);
