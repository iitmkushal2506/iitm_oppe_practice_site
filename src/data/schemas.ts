import type { TableSchema } from '../types';

export const FLIS_TABLES: TableSchema[] = [
  {
    name: 'teams',
    color: 'from-rose-700 to-pink-700',
    columns: [
      { name: 'team_id', type: 'varchar(10)', pk: true },
      { name: 'name', type: 'varchar(80)' },
      { name: 'city', type: 'varchar(80)' },
      { name: 'playground', type: 'varchar(80)' },
      { name: 'jersey_home_color', type: 'varchar(80)' },
      { name: 'jersey_away_color', type: 'varchar(80)' },
    ],
  },
  {
    name: 'players',
    color: 'from-pink-600 to-fuchsia-600',
    columns: [
      { name: 'player_id', type: 'varchar(10)', pk: true },
      { name: 'name', type: 'varchar(80)' },
      { name: 'dob', type: 'date' },
      { name: 'jersey_no', type: 'integer' },
      { name: 'team_id', type: 'varchar(10)', fk: { table: 'teams', column: 'team_id' } },
    ],
  },
  {
    name: 'managers',
    color: 'from-teal-700 to-cyan-700',
    columns: [
      { name: 'mgr_id', type: 'varchar(10)', pk: true },
      { name: 'name', type: 'varchar(80)' },
      { name: 'dob', type: 'date' },
      { name: 'team_id', type: 'varchar(10)', fk: { table: 'teams', column: 'team_id' } },
      { name: 'since', type: 'date' },
    ],
  },
  {
    name: 'referees',
    color: 'from-purple-700 to-violet-700',
    columns: [
      { name: 'referee_id', type: 'varchar(10)', pk: true },
      { name: 'name', type: 'varchar(80)' },
      { name: 'dob', type: 'date' },
    ],
  },
  {
    name: 'matches',
    color: 'from-orange-600 to-amber-600',
    columns: [
      { name: 'match_num', type: 'varchar(10)', pk: true },
      { name: 'match_date', type: 'date' },
      { name: 'host_team_id', type: 'varchar(10)', fk: { table: 'teams', column: 'team_id' } },
      { name: 'guest_team_id', type: 'varchar(10)', fk: { table: 'teams', column: 'team_id' } },
      { name: 'host_team_score', type: 'integer' },
      { name: 'guest_team_score', type: 'integer' },
    ],
  },
  {
    name: 'match_referees',
    color: 'from-blue-800 to-indigo-700',
    columns: [
      { name: 'match_num', type: 'varchar(10)', pk: true, fk: { table: 'matches', column: 'match_num' } },
      { name: 'referee', type: 'varchar(10)', fk: { table: 'referees', column: 'referee_id' } },
      { name: 'assistant_referee_1', type: 'varchar(10)', fk: { table: 'referees', column: 'referee_id' } },
      { name: 'assistant_referee_2', type: 'varchar(10)', fk: { table: 'referees', column: 'referee_id' } },
      { name: 'fourth_referee', type: 'varchar(10)', fk: { table: 'referees', column: 'referee_id' } },
    ],
  },
];

export const LIS_TABLES: TableSchema[] = [
  {
    name: 'departments',
    color: 'from-zinc-700 to-slate-700',
    columns: [
      { name: 'department_code', type: 'varchar(4)', pk: true },
      { name: 'department_name', type: 'varchar(80)' },
      { name: 'department_building', type: 'varchar(80)' },
    ],
  },
  {
    name: 'students',
    color: 'from-lime-700 to-emerald-700',
    columns: [
      { name: 'student_fname', type: 'varchar(80)' },
      { name: 'student_lname', type: 'varchar(80)' },
      { name: 'roll_no', type: 'varchar(20)', pk: true },
      { name: 'department_code', type: 'varchar(4)', fk: { table: 'departments', column: 'department_code' } },
      { name: 'gender', type: 'varchar(1)' },
      { name: 'dob', type: 'date' },
      { name: 'degree', type: 'varchar(80)' },
      { name: 'mobile_no', type: 'numeric(10)' },
    ],
  },
  {
    name: 'faculty',
    color: 'from-amber-700 to-yellow-700',
    columns: [
      { name: 'faculty_fname', type: 'varchar(80)' },
      { name: 'faculty_lname', type: 'varchar(80)' },
      { name: 'id', type: 'varchar(20)', pk: true },
      { name: 'department_code', type: 'varchar(4)', fk: { table: 'departments', column: 'department_code' } },
      { name: 'gender', type: 'varchar(1)' },
      { name: 'doj', type: 'date' },
      { name: 'mobile_no', type: 'numeric(10)' },
    ],
  },
  {
    name: 'staff',
    color: 'from-orange-600 to-amber-600',
    columns: [
      { name: 'staff_fname', type: 'varchar(80)' },
      { name: 'staff_lname', type: 'varchar(80)' },
      { name: 'id', type: 'varchar(20)', pk: true },
      { name: 'gender', type: 'varchar(1)' },
      { name: 'doj', type: 'date' },
      { name: 'mobile_no', type: 'numeric(10)' },
    ],
  },
  {
    name: 'quota',
    color: 'from-slate-700 to-zinc-700',
    columns: [
      { name: 'member_type', type: 'varchar(2)', pk: true },
      { name: 'max_books', type: 'int' },
      { name: 'max_duration', type: 'int' },
    ],
  },
  {
    name: 'members',
    color: 'from-green-700 to-emerald-700',
    columns: [
      { name: 'member_no', type: 'varchar(20)', pk: true },
      { name: 'member_class', type: 'varchar(20)' },
      { name: 'member_type', type: 'varchar(2)', fk: { table: 'quota', column: 'member_type' } },
      { name: 'roll_no', type: 'varchar(20)', fk: { table: 'students', column: 'roll_no' } },
      { name: 'id', type: 'varchar(20)', fk: { table: 'faculty', column: 'id' } },
    ],
  },
  {
    name: 'book_catalogue',
    color: 'from-rose-800 to-pink-800',
    columns: [
      { name: 'isbn_no', type: 'varchar(13)', pk: true },
      { name: 'title', type: 'varchar(256)' },
      { name: 'publisher', type: 'varchar(80)' },
      { name: 'year', type: 'int' },
    ],
  },
  {
    name: 'book_authors',
    color: 'from-pink-600 to-rose-600',
    columns: [
      { name: 'isbn_no', type: 'varchar(13)', pk: true, fk: { table: 'book_catalogue', column: 'isbn_no' } },
      { name: 'author_fname', type: 'varchar(80)', pk: true },
      { name: 'author_lname', type: 'varchar(80)', pk: true },
    ],
  },
  {
    name: 'book_copies',
    color: 'from-emerald-700 to-green-700',
    columns: [
      { name: 'isbn_no', type: 'varchar(13)', fk: { table: 'book_catalogue', column: 'isbn_no' } },
      { name: 'accession_no', type: 'varchar(20)', pk: true },
    ],
  },
  {
    name: 'book_issue',
    color: 'from-blue-800 to-indigo-800',
    columns: [
      { name: 'member_no', type: 'varchar(20)', pk: true, fk: { table: 'members', column: 'member_no' } },
      { name: 'accession_no', type: 'varchar(20)', pk: true, fk: { table: 'book_copies', column: 'accession_no' } },
      { name: 'doi', type: 'date' },
    ],
  },
];

export const UNIVERSITY_TABLES: TableSchema[] = [
  {
    name: 'classroom',
    color: 'from-sky-700 to-cyan-700',
    columns: [
      { name: 'building', type: 'varchar(15)', pk: true },
      { name: 'room_number', type: 'varchar(7)', pk: true },
      { name: 'capacity', type: 'numeric(4,0)' },
    ],
  },
  {
    name: 'department',
    color: 'from-indigo-700 to-blue-700',
    columns: [
      { name: 'dept_name', type: 'varchar(20)', pk: true },
      { name: 'building', type: 'varchar(15)' },
      { name: 'budget', type: 'numeric(12,2)' },
    ],
  },
  {
    name: 'course',
    color: 'from-blue-700 to-sky-700',
    columns: [
      { name: 'course_id', type: 'varchar(8)', pk: true },
      { name: 'title', type: 'varchar(50)' },
      { name: 'dept_name', type: 'varchar(20)', fk: { table: 'department', column: 'dept_name' } },
      { name: 'credits', type: 'numeric(2,0)' },
    ],
  },
  {
    name: 'instructor',
    color: 'from-violet-700 to-indigo-700',
    columns: [
      { name: 'id', type: 'varchar(5)', pk: true },
      { name: 'name', type: 'varchar(20)' },
      { name: 'dept_name', type: 'varchar(20)', fk: { table: 'department', column: 'dept_name' } },
      { name: 'salary', type: 'numeric(8,2)' },
    ],
  },
  {
    name: 'section',
    color: 'from-cyan-700 to-teal-700',
    columns: [
      { name: 'course_id', type: 'varchar(8)', pk: true, fk: { table: 'course', column: 'course_id' } },
      { name: 'sec_id', type: 'varchar(8)', pk: true },
      { name: 'semester', type: 'varchar(6)', pk: true },
      { name: 'year', type: 'numeric(4,0)', pk: true },
      { name: 'building', type: 'varchar(15)', fk: { table: 'classroom', column: 'building' } },
      { name: 'room_number', type: 'varchar(7)', fk: { table: 'classroom', column: 'room_number' } },
      { name: 'time_slot_id', type: 'varchar(4)', fk: { table: 'time_slot', column: 'time_slot_id' } },
    ],
  },
  {
    name: 'teaches',
    color: 'from-slate-700 to-sky-800',
    columns: [
      { name: 'id', type: 'varchar(5)', pk: true, fk: { table: 'instructor', column: 'id' } },
      { name: 'course_id', type: 'varchar(8)', pk: true, fk: { table: 'section', column: 'course_id' } },
      { name: 'sec_id', type: 'varchar(8)', pk: true },
      { name: 'semester', type: 'varchar(6)', pk: true },
      { name: 'year', type: 'numeric(4,0)', pk: true },
    ],
  },
  {
    name: 'student',
    color: 'from-emerald-700 to-teal-700',
    columns: [
      { name: 'id', type: 'varchar(5)', pk: true },
      { name: 'name', type: 'varchar(20)' },
      { name: 'dept_name', type: 'varchar(20)', fk: { table: 'department', column: 'dept_name' } },
      { name: 'tot_cred', type: 'numeric(3,0)' },
    ],
  },
  {
    name: 'takes',
    color: 'from-teal-700 to-cyan-800',
    columns: [
      { name: 'id', type: 'varchar(5)', pk: true, fk: { table: 'student', column: 'id' } },
      { name: 'course_id', type: 'varchar(8)', pk: true, fk: { table: 'section', column: 'course_id' } },
      { name: 'sec_id', type: 'varchar(8)', pk: true },
      { name: 'semester', type: 'varchar(6)', pk: true },
      { name: 'year', type: 'numeric(4,0)', pk: true },
      { name: 'grade', type: 'varchar(2)' },
    ],
  },
  {
    name: 'advisor',
    color: 'from-indigo-800 to-violet-800',
    columns: [
      { name: 's_id', type: 'varchar(5)', pk: true, fk: { table: 'student', column: 'id' } },
      { name: 'i_id', type: 'varchar(5)', fk: { table: 'instructor', column: 'id' } },
    ],
  },
  {
    name: 'time_slot',
    color: 'from-blue-800 to-slate-700',
    columns: [
      { name: 'time_slot_id', type: 'varchar(4)', pk: true },
      { name: 'day', type: 'varchar(1)', pk: true },
      { name: 'start_time', type: 'varchar(5)', pk: true },
      { name: 'end_time', type: 'varchar(5)' },
    ],
  },
  {
    name: 'prereq',
    color: 'from-fuchsia-700 to-purple-700',
    columns: [
      { name: 'course_id', type: 'varchar(8)', pk: true, fk: { table: 'course', column: 'course_id' } },
      { name: 'prereq_id', type: 'varchar(8)', pk: true, fk: { table: 'course', column: 'course_id' } },
    ],
  },
];

export const ECOMMERCE_TABLES: TableSchema[] = [
  {
    name: 'users',
    color: 'from-pink-600 to-rose-600',
    columns: [
      { name: 'user_id', type: 'varchar(20)', pk: true },
      { name: 'user_name', type: 'varchar(255)' },
      { name: 'email', type: 'varchar(255)' },
      { name: 'mobile_no', type: 'varchar(20)' },
      { name: 'billing_address', type: 'varchar(255)' },
    ],
  },
  {
    name: 'address',
    color: 'from-sky-700 to-blue-700',
    columns: [
      { name: 'user_id', type: 'varchar(20)', pk: true, fk: { table: 'users', column: 'user_id' } },
      { name: 'street_address', type: 'varchar(255)' },
      { name: 'city', type: 'varchar(255)' },
      { name: 'state', type: 'varchar(255)' },
      { name: 'pin_code', type: 'integer' },
      { name: 'country', type: 'varchar(255)' },
    ],
  },
  {
    name: 'categories',
    color: 'from-rose-700 to-pink-700',
    columns: [
      { name: 'category_id', type: 'varchar(20)', pk: true },
      { name: 'category_name', type: 'varchar(255)' },
    ],
  },
  {
    name: 'product',
    color: 'from-indigo-700 to-blue-700',
    columns: [
      { name: 'product_id', type: 'varchar(25)', pk: true },
      { name: 'category_id', type: 'varchar(20)', fk: { table: 'categories', column: 'category_id' } },
      { name: 'product_name', type: 'varchar(255)' },
      { name: 'price', type: 'integer' },
      { name: 'quantity', type: 'integer' },
    ],
  },
  {
    name: 'orders',
    color: 'from-cyan-700 to-sky-700',
    columns: [
      { name: 'order_id', type: 'varchar(20)', pk: true },
      { name: 'product_id', type: 'varchar(20)', fk: { table: 'product', column: 'product_id' } },
      { name: 'user_id', type: 'varchar(20)', fk: { table: 'users', column: 'user_id' } },
      { name: 'quantity', type: 'integer' },
      { name: 'date_ordered', type: 'date' },
    ],
  },
  {
    name: 'payment',
    color: 'from-emerald-700 to-teal-700',
    columns: [
      { name: 'payment_id', type: 'varchar(20)', pk: true },
      { name: 'user_id', type: 'varchar(20)', fk: { table: 'users', column: 'user_id' } },
      { name: 'order_id', type: 'varchar(20)', fk: { table: 'orders', column: 'order_id' } },
      { name: 'payment_date', type: 'date' },
      { name: 'amount', type: 'float' },
      { name: 'payment_method', type: 'varchar(255)' },
    ],
  },
  {
    name: 'reviews',
    color: 'from-fuchsia-700 to-pink-700',
    columns: [
      { name: 'review_id', type: 'varchar(20)', pk: true },
      { name: 'product_id', type: 'varchar(20)', fk: { table: 'product', column: 'product_id' } },
      { name: 'user_id', type: 'varchar(20)', fk: { table: 'users', column: 'user_id' } },
      { name: 'rating', type: 'integer' },
    ],
  },
];
