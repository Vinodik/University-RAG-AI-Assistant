import os
from sqlalchemy.orm import Session
from app.models import User, Document
from app.repositories import user_repo, document_repo
from app.services.document_service import handle_document_upload

UNIVERSITY_DOCUMENTS = [
    {
        "filename": "1_University_Academic_Regulations_2025.txt",
        "title": "University Academic Regulations & Policy 2025",
        "content": """
OFFICIAL UNIVERSITY ACADEMIC REGULATIONS & POLICIES (2025-2026)
CAMPUS ADMINISTRATION & ACADEMIC COUNCIL

CHAPTER 1: ATTENDANCE & ELIGIBILITY
Section 1.1 Minimum Attendance Requirement
Every student is required to maintain a minimum of 75% attendance in all theory and laboratory courses to be eligible to appear for the end-semester university examinations (SEE).
Section 1.2 Condonation of Shortage of Attendance
In cases of genuine medical emergencies or university-sponsored extra-curricular representation, condonation of attendance shortage up to 10% (i.e. maintaining between 65% and 74%) may be granted by the Academic Dean upon recommendation from the Head of Department. A medical certificate from a registered medical practitioner along with an official application must be submitted within 3 working days of returning to campus.

CHAPTER 2: EXAMINATION RULES & GRADING SYSTEM
Section 2.1 Evaluation Breakdown
Courses are evaluated based on Continuous Internal Evaluation (CIE) carrying 40% weightage and End-Semester Examination (SEE) carrying 60% weightage.
Section 2.2 Passing Criteria
A candidate must secure a minimum of 40% marks in SEE (24 out of 60) and a cumulative total of 45% (CIE + SEE combined) to pass a subject.
Section 2.3 Re-examination & Makeup Exams
Students failing in up to two subjects in a semester are eligible for supplementary examinations conducted within 30 days of result publication.
"""
    },
    {
        "filename": "2_Examination_Ordinance_and_Evaluation_Scheme.txt",
        "title": "Examination Ordinance and Evaluation Scheme",
        "content": """
OFFICIAL ORDINANCE ON EXAMINATIONS AND EVALUATION
OFFICE OF THE CONTROLLER OF EXAMINATIONS

ARTICLE I: CONTINUOUS INTERNAL EVALUATION (CIE)
1. CIE components include two Mid-Semester Written Examinations (20 marks each, scaled to 25 marks), surprise quizzes/assignments (10 marks), and lab performance/viva (5 marks), totaling 40 marks.
2. Attendance in Mid-Semester exams is compulsory. Re-test for mid-semester exams is permitted only for medical hospitalization or sports representation authorized by the Dean.

ARTICLE II: END-SEMESTER EXAMINATION (SEE)
1. SEE is conducted for 100 marks scaled down to 60 marks.
2. Duration of SEE theory exams is 3 hours per subject.
3. Use of non-programmable scientific calculators is permitted unless specified otherwise on the question paper.
4. Malpractice during examinations results in immediate cancellation of the paper and suspension from remaining exams for the semester.
"""
    },
    {
        "filename": "3_UG_Computer_Science_Syllabus_2024_2028.txt",
        "title": "B.Tech Computer Science Engineering Syllabus",
        "content": """
DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING
B.TECH CSE CURRICULUM (4-YEAR PROGRAM)

SEMESTER I & II: FOUNDATION
- CS101: Programming in C and Problem Solving (4 Credits)
  Topics: Data types, control structures, pointers, dynamic memory allocation, file I/O.
- CS102: Data Structures and Algorithms (4 Credits)
  Topics: Arrays, Stacks, Queues, Linked Lists, Binary Trees, Graph Traversal, Sorting (Quick, Merge, Heap).

SEMESTER III & IV: CORE COMPUTER SCIENCE
- CS201: Object Oriented Programming with Java/C++ (3 Credits)
- CS202: Database Management Systems (4 Credits)
  Topics: Relational algebra, SQL, Normalization (1NF, 2NF, 3NF, BCNF), ACID properties, Transactions.
- CS203: Operating Systems (4 Credits)
  Topics: Process management, CPU Scheduling, Synchronization, Memory Management, Paging, Deadlocks.
- CS204: Computer Networks (3 Credits)
  Topics: OSI & TCP/IP Model, Routing Algorithms, IP Addressing, TCP/UDP Protocols, Socket Programming.

SEMESTER V & VI: ADVANCED ELECTIVES
- CS301: Artificial Intelligence and Machine Learning (4 Credits)
- CS302: Cloud Computing and Distributed Systems (3 Credits)
- CS303: Software Engineering and Agile Methodologies (3 Credits)
"""
    },
    {
        "filename": "4_UG_Data_Science_Syllabus_2024_2028.txt",
        "title": "B.Tech Data Science & AI Curriculum Structure",
        "content": """
DEPARTMENT OF DATA SCIENCE AND ARTIFICIAL INTELLIGENCE
B.TECH DATA SCIENCE SYLLABUS

CORE COURSES:
1. DS201: Applied Linear Algebra and Calculus for Data Science (4 Credits)
   Topics: Matrix decomposition, SVD, PCA, Vector spaces, Eigenvalues, Gradient Descent.
2. DS202: Statistical Inference and Probability (3 Credits)
   Topics: Probability distributions, Hypothesis testing, ANOVA, Bayesian inference.
3. DS301: Deep Learning and Neural Networks (4 Credits)
   Topics: Perceptrons, CNNs for Computer Vision, RNNs, LSTMs, Transformers, PyTorch/TensorFlow labs.
4. DS302: Natural Language Processing and LLMs (4 Credits)
   Topics: Text processing, N-grams, Word Embeddings (Word2Vec, GloVe), Attention Mechanism, RAG Architecture, Vector DBs.

LABORATORY REQUIREMENTS:
- Minimum 85% attendance required in practical hands-on GPU lab sessions.
- Final year Capstone Project must be published in a peer-reviewed IEEE/Scopus venue or submitted as a patent application.
"""
    },
    {
        "filename": "5_UG_Electronics_and_Communication_Syllabus.txt",
        "title": "B.Tech Electronics & Communication Syllabus",
        "content": """
DEPARTMENT OF ELECTRONICS AND COMMUNICATION ENGINEERING
ECE CURRICULUM HIGHLIGHTS

SEMESTER CORE COURSES:
- EC201: Analog & Digital Circuit Design (4 Credits)
  Topics: Operational Amplifiers, Logic Gates, Flip-Flops, Multiplexers, Counters.
- EC202: Signals and Systems (4 Credits)
  Topics: Continuous and Discrete Signals, Fourier Transform, Z-Transform, Laplace Transform, LTI Systems.
- EC301: Microprocessors and Microcontrollers (4 Credits)
  Topics: 8086 Assembly Language, ARM Cortex-M architecture, Interfacing Sensors, Timers, Interrupts.
- EC302: Wireless & Mobile Communication (3 Credits)
  Topics: Cellular concepts, 4G LTE, 5G NR architecture, Antenna wave propagation.

PRACTICAL LAB REQUIREMENTS:
- Hardware kit safety rules must be strictly adhered to in VLSI and Embedded Systems laboratories.
- Equipment damage caused by negligence will incur a replacement fine equal to 100% of equipment cost.
"""
    },
    {
        "filename": "6_Attendance_Policy_and_Medical_Condonation_Circular.txt",
        "title": "Official Circular on Attendance Condonation Procedure",
        "content": """
OFFICE OF THE DEAN ACADEMIC AFFAIRS
CIRCULAR NO: UNIV/ACAD/ATTN/2025/08

SUBJECT: ATTENDANCE CONDONATION AND MEDICAL LEAVE PROCEDURE

1. MANDATORY BENCHMARK: All undergraduate and postgraduate students must secure a minimum of 75% attendance in each subject to be eligible for End-Semester Examinations (SEE).
2. DEBARRING CLAUSE: Students securing less than 65% attendance under any circumstances will be DEBARRED (grade 'N') and must re-register for the course in subsequent academic years.
3. CONDONATION RANGE (65% to 74%): Condonation may be granted strictly on the following grounds:
   a) Medical Emergency requiring hospitalization (Hospital admission & discharge summary required).
   b) Representing the University in National/State sports tournaments, cultural fests, or hackathons.
   c) Bereavement in immediate family.
4. APPLICATION TIMELINE: Condonation applications with supporting documents must be submitted to the HOD within 3 working days of resuming classes. Applications submitted after 3 days will be rejected automatically.
5. CONDONATION FEE: Approved condonation requires payment of INR 1,500 per subject as administrative Processing Fee.
"""
    },
    {
        "filename": "7_Merit_and_Need_Based_Scholarship_Notice_2025.txt",
        "title": "University Scholarship and Financial Aid Directive 2025",
        "content": """
STUDENT WELFARE DIVISION
UNIVERSITY SCHOLARSHIP SCHEME (ACADEMIC YEAR 2025-2026)

CATEGORY A: MERIT SCHOLARSHIP
- Eligibility: Students securing SGPA/CGPA of 9.0 or above in the previous academic year with no active backlogs.
- Benefit: 25% waiver on annual tuition fee for the following academic year.
- Award: Top 3 rank holders in each engineering discipline receive an additional Cash Award of INR 25,000.

CATEGORY B: NEED-BASED FINANCIAL ASSISTANCE
- Eligibility: Annual gross family income from all sources less than INR 3,500,000 (INR 3.5 Lakhs).
- Required Documents: Income Tax Return (ITR) / Tehsildar Income Certificate, Bank statements for preceding 12 months.
- Benefit: Up to 50% tuition fee waiver evaluated by the University Financial Aid Board.

APPLICATION DEADLINE: September 30, 2025. Late submissions will not be considered.
"""
    },
    {
        "filename": "8_Hostel_Rules_and_Code_of_Conduct_2025.txt",
        "title": "University Hostel Regulations and Curfew Timings",
        "content": """
DEPARTMENT OF STUDENT HOUSING & HOSTEL ADMINISTRATION
HOSTEL CODE OF CONDUCT & SAFETY RULES

1. CURFEW TIMINGS:
   - Boys and Girls Hostels curfew time is strictly 9:30 PM on weekdays (Mon-Fri) and 10:00 PM on weekends (Sat-Sun).
   - Biometric attendance is recorded at the hostel main gate at 9:30 PM daily.

2. NIGHT LEAVE & OUT-STATION PASSES:
   - Out-station leave passes must be applied online via the Student Portal 24 hours prior to departure.
   - Parental approval via SMS/OTP verification is mandatory for all night out passes.

3. PROHIBITED SUBSTANCES & ITEMS:
   - Possession or consumption of alcohol, narcotics, tobacco, or hazardous chemicals is strictly prohibited. Violation leads to immediate expulsion from hostel and academic suspension for 1 academic year.
   - Use of heavy electrical appliances (heaters, induction stoves, iron boxes) in rooms is forbidden. A fine of INR 2,000 will be levied for unauthorized items.

4. MESS TIMINGS:
   - Breakfast: 7:30 AM - 9:00 AM
   - Lunch: 12:15 PM - 2:00 PM
   - Snacks: 5:00 PM - 6:00 PM
   - Dinner: 7:30 PM - 9:15 PM
"""
    },
    {
        "filename": "9_Fee_Structure_and_Late_Payment_Penalty_Notice.txt",
        "title": "University Fee Payment Schedule and Fine Slabs",
        "content": """
FINANCE AND ACCOUNTS DEPARTMENT
NOTIFICATION: TUITION & EXAMINATION FEE SCHEDULE 2025-2026

1. DUE DATES:
   - Odd Semester Tuition Fee Due Date: August 10, 2025.
   - Even Semester Tuition Fee Due Date: January 15, 2026.

2. LATE PAYMENT PENALTY SLABS:
   - Delay up to 7 days after due date: INR 500 fine.
   - Delay between 8 to 20 days: INR 2,000 fine.
   - Delay beyond 20 days: Name removed from active rolls; re-admission fee of INR 5,000 required along with Dean approval.

3. MODE OF PAYMENT:
   - Fees must be paid exclusively online through the official University SBI Collect Payment Portal.
   - Cash payments or personal cheques are not accepted under any circumstances.
"""
    },
    {
        "filename": "10_Anti_Ragging_Directive_and_Disciplinary_Rules.txt",
        "title": "UGC Anti-Ragging Mandatory Guidelines and Helpline",
        "content": """
OFFICE OF THE REGISTRAR
ANTI-RAGGING DIRECTIVE & ZERO-TOLERANCE POLICY

In compliance with the directives of the Honorable Supreme Court of India and UGC Regulations, ragging in any form inside or outside the university campus is strictly banned.

WHAT CONSTITUTES RAGGING:
- Any conduct by a student whether by words spoken or written or by an act having the effect of teasing, treating, or handling with rudeness a fresher or any other student.
- Financial extortion or forceful physical/mental tasks.

CONSEQUENCES OF RAGGING:
1. Cancellation of admission.
2. Suspension from attending classes and academic privileges.
3. Debarring from appearing in any test/examination.
4. Registration of FIR with local police under non-bailable criminal offenses.

NATIONAL ANTI-RAGGING HELPLINE: 1800-180-5522 (24x7 Toll-Free)
UNIVERSITY ANTI-RAGGING CELL EMAIL: antiragging@university.edu
"""
    },
    {
        "filename": "11_Library_Access_and_Digital_Resource_Policy.txt",
        "title": "Central Library Access Rules and IEEE E-Resources",
        "content": """
CENTRAL LIBRARY & INFORMATION RESOURCE CENTER
LIBRARY USER RULES & DIGITAL ACCESS

1. MEMBERSHIP & ISSUANCE:
   - Undergraduate Students: 4 books for 14 days.
   - Postgraduate / PhD Scholars: 8 books for 30 days.
   - Renewal is allowed once if the book is not reserved by another user.

2. OVERDUE FINES:
   - INR 5 per day per book for general collection.
   - INR 20 per day for reference books or overnight reserve collection.

3. DIGITAL DATABASE ACCESS:
   - Off-campus access to IEEE Xplore, ScienceDirect, ACM Digital Library, and Springer e-books is provided via Shibboleth / RemoteLogon credentials.
   - Bulk downloading of systematic journal papers using automated web scrapers is forbidden and results in revocation of digital access.
"""
    },
    {
        "filename": "12_Internship_and_Industrial_Training_Guidelines.txt",
        "title": "Mandatory Summer Internship Guidelines & NOC Rules",
        "content": """
TRAINING AND PLACEMENT CELL (T&P)
INTERNSHIP REGULATIONS FOR B.TECH & M.TECH STUDENTS

1. MANDATORY DURATION: All B.Tech students must complete a mandatory minimum 6-week industrial internship during the summer vacation after Semester VI.
2. NO OBJECTION CERTIFICATE (NOC):
   - NOC for internship must be requested through T&P portal at least 15 days prior to internship start date.
   - NOC will be issued only if student has no active academic backlogs and attendance >= 75%.
3. EVALUATION & CREDITS:
   - Summer Internship carries 2 Academic Credits in Semester VII.
   - Evaluation is based on Internship Report submission, Employer Feedback Form, and Viva Presentation before Department Panel.
"""
    },
    {
        "filename": "13_Revaluation_and_Answer_Script_Verification_Rules.txt",
        "title": "Answer Script Photocopy and Revaluation Ordinance",
        "content": """
CONTROLLER OF EXAMINATIONS
REVALUATION & ANSWER SCRIPT VERIFICATION PROCEDURE

1. PHOTOCOPY OF ANSWER SCRIPT:
   - Students unsatisfied with SEE evaluation can apply for a digital photocopy of their answer script within 7 days of result declaration.
   - Fee: INR 500 per subject.

2. REVALUATION APPLICATION:
   - Revaluation application can be submitted after receiving the answer script photocopy within 5 days.
   - Fee: INR 1,200 per subject.

3. MARKS REVISION RULE:
   - If the change in marks after revaluation is greater than or equal to 15% of maximum marks, the revised higher mark will be awarded on the official Grade Sheet.
   - If the change is less than 5%, the original mark remains unchanged.
"""
    },
    {
        "filename": "14_Student_Exchange_and_Credit_Transfer_Policy.txt",
        "title": "International Student Exchange & Credit Transfer Policy",
        "content": """
INTERNATIONAL RELATIONS & GLOBAL MOBILITY OFFICE
STUDENT EXCHANGE & CREDIT TRANSFER ORDINANCE

1. ELIGIBILITY FOR EXCHANGE PROGRAM:
   - Undergraduate students completed Semester IV with CGPA >= 8.0 and no active backlogs.
   - Foreign language proficiency certificate (B2 level) where applicable for non-English host universities.

2. CREDIT CONVERSION:
   - 1 ECTS (European Credit Transfer System) = 0.6 University Credits.
   - Maximum allowed credit transfer during a 1-semester exchange program is 20 University Credits.
   - Course equivalency mapping must be pre-approved by Department Academic Committee before departure.
"""
    },
    {
        "filename": "15_Research_Grant_and_Publication_Incentive_Scheme.txt",
        "title": "Research Publication Incentive Directive 2025",
        "content": """
OFFICE OF RESEARCH & DEVELOPMENT (R&D)
RESEARCH INCENTIVE & JOURNAL PUBLICATION SCHEME

To encourage high-impact research output from students and faculty:

1. PUBLICATION INCENTIVES:
   - SCI / Scopus Q1 Journal Publication: Cash Prize of INR 20,000 per paper + 100% Registration Fee reimbursement for presenting at IEEE/ACM Flagship Conferences.
   - Scopus Q2 Journal Publication: Cash Prize of INR 10,000 per paper.

2. PATENT FILING SUPPORT:
   - Full financial sponsorship of patent drafting, attorney fees, and official filing fees for university-affiliated student patent applications approved by IPR Cell.
"""
    },
    {
        "filename": "16_PhD_Regulations_and_Dissertation_Guidelines_2025.txt",
        "title": "Doctor of Philosophy (PhD) Coursework & Viva Regulations",
        "content": """
BOARD OF POSTGRADUATE STUDIES & RESEARCH
PhD DEGREE ORDINANCE 2025

1. COURSEWORK REQUIREMENT:
   - All newly registered PhD scholars must complete 12 credits of mandatory coursework including Research Methodology (4 credits) and Research Ethics (2 credits) within the first 2 semesters securing minimum Grade B.

2. COMPREHENSIVE EXAMINATION:
   - Must be cleared within 18 months of enrollment. Failure to pass in 2 attempts leads to cancellation of PhD registration.

3. DISSERTATION SUBMISSION CRITERIA:
   - Minimum 2 research papers published in Scopus/Web of Science indexed journals.
   - Plagiarism check using Turnitin must report overall Similarity Index < 10% (excluding bibliography and self-citations).
"""
    },
    {
        "filename": "17_Annual_Convocation_Notice_2025.txt",
        "title": "Annual Convocation Degree Distribution Notice",
        "content": """
OFFICE OF THE REGISTRAR
NOTIFICATION: 18TH ANNUAL CONVOCATION CEREMONY 2025

1. CONVOCATION DATE: November 15, 2025 at University Main Auditorium.
2. DEGREE REGISTRATION:
   - Graduating students must register online on the Convocation Portal on or before October 15, 2025.
   - Convocation Fee: INR 2,500 (includes Academic Robes rental and Gold-embossed Original Degree Certificate folder).
3. NO DUES CLEARANCE:
   - Degree certificates will be issued ONLY after complete clearance of Library dues, Hostel dues, T&P dues, and Financial Accounts.
"""
    },
    {
        "filename": "18_Campus_Wi-Fi_and_IT_Usage_Policy.txt",
        "title": "Campus IT Infrastructure and Wi-Fi Security Policy",
        "content": """
CENTRAL COMPUTER CENTER & IT SERVICES
ACCEPTABLE IT USAGE POLICY

1. NETWORK ACCESS CREDENTIALS:
   - Every student is provided a individual LDAP account for Wi-Fi and lab workstation access.
   - Account sharing is strictly illegal. Any unauthorized activity originating from a user's IP will be attributed to account holder.

2. BANDWIDTH ALLOCATION:
   - Campus Wi-Fi bandwidth quota is 10 GB per student per day with speeds up to 100 Mbps.
   - Peer-to-peer torrenting, downloading copyrighted media, and accessing illegal gambling/torrent websites are blocked at firewall level and subject to IT account suspension.
"""
    }
]

def seed_official_university_documents(db: Session, admin_user_id: str):
    """
    Seeds 18 rich official university documents into SQLite and vector store if not already present.
    """
    print("Checking and seeding official university documents into Knowledge Base...")
    seeded_count = 0

    for doc_data in UNIVERSITY_DOCUMENTS:
        filename = doc_data["filename"]
        title = doc_data["title"]
        content = doc_data["content"].strip()

        # Check if document with this title already exists
        existing = document_repo.get_documents_for_user(db, admin_user_id, include_shared=True)
        existing_titles = [d.title for d in existing]

        if title not in existing_titles:
            try:
                handle_document_upload(
                    db=db,
                    file_bytes=content.encode("utf-8"),
                    filename=filename,
                    owner_id=admin_user_id,
                    is_shared=True  # Make institutional document available to all students
                )
                seeded_count += 1
                print(f"  [+] Seeded & Indexed: {title}")
            except Exception as e:
                print(f"  [!] Failed to seed {title}: {e}")

    print(f"Seeding complete! Added {seeded_count} new institutional documents.")
