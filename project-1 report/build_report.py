"""
Build MediScript IT087_IT088 project report from scratch.
Models the exact structure of demo report.docx.
Run from: d:\Project-1(sem-6)\project-1 report\
"""
import docx
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import os, re

UML = r"UML"
OUT = r"MediScript.docx"

# -----------------------------------------------------------------------
# Helpers
# -----------------------------------------------------------------------
def cp(doc, text, sz=12, bold=False, align=WD_ALIGN_PARAGRAPH.CENTER,
        space_before=0, space_after=12, italic=False):
    """Add a plain formatted paragraph."""
    p = doc.add_paragraph()
    p.alignment = align
    p.paragraph_format.space_before = Pt(space_before)
    p.paragraph_format.space_after  = Pt(space_after)
    r = p.add_run(text)
    r.font.name   = "Times New Roman"
    r.font.size   = Pt(sz)
    r.font.bold   = bold
    r.font.italic = italic
    return p

def heading(doc, text, level=1):
    """Add a heading that exactly matches demo report style:
       H1 -> chapter heading (centred, 14pt bold underlined)
       H2 -> section (left, 12pt bold)
       H3 -> subsection (left, 12pt bold italic)
    """
    p = doc.add_paragraph()
    if level == 1:
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(12)
        p.paragraph_format.space_after  = Pt(12)
        r = p.add_run(text)
        r.font.name = "Times New Roman"
        r.font.size = Pt(14)
        r.font.bold = True
        r.font.underline = True
    elif level == 2:
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after  = Pt(6)
        r = p.add_run(text)
        r.font.name = "Times New Roman"
        r.font.size = Pt(12)
        r.font.bold = True
    else:
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(8)
        p.paragraph_format.space_after  = Pt(4)
        r = p.add_run(text)
        r.font.name = "Times New Roman"
        r.font.size = Pt(12)
        r.font.bold = True
        r.font.italic = True
    return p

def body(doc, text, align=WD_ALIGN_PARAGRAPH.JUSTIFY):
    """Add a body paragraph."""
    p = doc.add_paragraph()
    p.alignment = align
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.first_line_indent = Pt(18)
    r = p.add_run(text)
    r.font.name = "Times New Roman"
    r.font.size = Pt(12)
    return p

def bullet(doc, text, indent=0):
    """Add a bullet-style list paragraph."""
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.left_indent = Pt(36 + indent * 18)
    r = p.add_run(text)
    r.font.name = "Times New Roman"
    r.font.size = Pt(12)
    return p

def insert_image(doc, img_path, caption="", width=Inches(5.5)):
    """Insert an image centered with an optional caption."""
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after  = Pt(4)
    r = p.add_run()
    r.add_picture(img_path, width=width)
    if caption:
        cap = doc.add_paragraph()
        cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        cap.paragraph_format.space_after = Pt(12)
        cr = cap.add_run(caption)
        cr.font.name   = "Times New Roman"
        cr.font.size   = Pt(11)
        cr.font.italic = True

def chapter_break(doc):
    doc.add_page_break()

# -----------------------------------------------------------------------
# Document
# -----------------------------------------------------------------------
doc = Document()

# Page margins (matching demo report ~1 inch margins)
section = doc.sections[0]
section.top_margin    = Inches(1)
section.bottom_margin = Inches(1)
section.left_margin   = Inches(1.25)
section.right_margin  = Inches(1.25)

# -----------------------------------------------------------------------
# PAGE 1 – COVER PAGE
# -----------------------------------------------------------------------
for _ in range(2): doc.add_paragraph()

cp(doc, "A", sz=13)
cp(doc, "Project Report", sz=13)
cp(doc, "on", sz=13, space_after=18)

cp(doc, "MediScript", sz=22, bold=True, space_after=4)
cp(doc, "Hospital Management System", sz=16, bold=True, space_after=24)
cp(doc, "BTech-IT, Sem VI", sz=13, bold=True, space_after=48)

cp(doc, "Prepared By:", sz=12, space_after=4)
cp(doc, "Patel Krish Vipulbhai (IT-087)", sz=12, bold=True, space_after=2)
cp(doc, "Patel Prem Bharatkumar (IT-088)", sz=12, bold=True, space_after=48)

cp(doc, "Guided By: Prof. Sunil K Vithlani", sz=12, bold=True, space_after=2)
cp(doc, "Dept. of Information Technology", sz=12, space_after=36)

cp(doc, "Department of Information Technology Faculty of Technology,", sz=12, space_after=2)
cp(doc, "Dharmsinh Desai University College road, Nadiad- 387001", sz=12, space_after=12)
cp(doc, "April, 2026", sz=12, bold=True)

chapter_break(doc)

# -----------------------------------------------------------------------
# PAGE 2 – CANDIDATE'S DECLARATION
# -----------------------------------------------------------------------
heading(doc, "CANDIDATE'S DECLARATION", level=1)
doc.add_paragraph()
body(doc, "We declare that 6th semester report entitled \u201cMediScript\u201d is our own work conducted "
          "under the supervision of the guide Prof. Sunil K Vithlani.")
body(doc, "We further declare that to the best of our knowledge the report for B.Tech. VI semester "
          "does not contain part of the work which has been submitted either in this or any other "
          "university without proper citation.")
doc.add_paragraph()
doc.add_paragraph()

for name, sid in [("Patel Krish Vipulbhai",  "22ITUOS008"),
                  ("Patel Prem Bharatkumar", "22ITUOS082")]:
    cp(doc, "Candidate\u2019s Signature", sz=12, bold=True,
       align=WD_ALIGN_PARAGRAPH.LEFT, space_after=2)
    cp(doc, name, sz=12, align=WD_ALIGN_PARAGRAPH.LEFT, space_after=0)
    cp(doc, f"Student ID: {sid}", sz=12, align=WD_ALIGN_PARAGRAPH.LEFT, space_after=18)

chapter_break(doc)

# -----------------------------------------------------------------------
# PAGE 3 – CERTIFICATE
# -----------------------------------------------------------------------
cp(doc, "DHARMSINH DESAI UNIVERSITY", sz=16, bold=True, space_after=2)
cp(doc, "NADIAD-387001, GUJARAT", sz=13, bold=True, space_after=24)
heading(doc, "CERTIFICATE", level=1)
body(doc, "This is to certify that the project carried out in the subject of Project-I, "
          "entitled \u201cMediScript \u2014 Hospital Management System\u201d and recorded in this "
          "report is a bonafide report of work of:")
for name, roll, sid in [
        ("Patel Krish Vipulbhai",  "IT-087", "22ITUOS008"),
        ("Patel Prem Bharatkumar", "IT-088", "22ITUOS082")]:
    cp(doc, f"{name}    Roll No. {roll}   ID No: {sid}",
       sz=12, align=WD_ALIGN_PARAGRAPH.LEFT, space_after=4)

body(doc, "of Department of Information Technology, Semester VI. "
          "They were involved in Project work during academic year 2025\u20132026.")
doc.add_paragraph()
doc.add_paragraph()
for line in [
    "Assistant Prof. Sunil K Vithlani (Project Guide),",
    "Department of Information Technology, Faculty of Technology,",
    "Dharmsinh Desai University, Nadiad"]:
    cp(doc, line, sz=12, align=WD_ALIGN_PARAGRAPH.LEFT, space_after=2)
doc.add_paragraph()
for line in [
    "Prof. (Dr.) V. K. Dabhi",
    "Head, Department of Information Technology, Faculty of Technology,",
    "Dharmsinh Desai University, Nadiad",
    "Date: ___________"]:
    cp(doc, line, sz=12, align=WD_ALIGN_PARAGRAPH.LEFT, space_after=2)

chapter_break(doc)

# -----------------------------------------------------------------------
# PAGE 4 – ACKNOWLEDGEMENT
# -----------------------------------------------------------------------
heading(doc, "ACKNOWLEDGEMENT", level=1)
body(doc, "We would like to express our sincere gratitude to Dharmsinh Desai University (DDU) "
          "and the Department of Information Technology for providing us with the opportunity "
          "to work on this project, MediScript. This project has been a valuable learning experience, "
          "allowing us to apply our technical skills and gain practical insights into web development.")
body(doc, "We are especially thankful to our respected Head of Department, Prof. (Dr.) V. K. Dabhi, "
          "for creating a positive and growth-oriented academic environment. His leadership and vision "
          "have continuously motivated us to strive for excellence in both academic and practical pursuits.")
body(doc, "We extend our heartfelt appreciation to our guide, Prof. Sunil K. Vithlani, for his constant "
          "support, valuable guidance, and encouragement throughout the development of this project. "
          "His insightful suggestions and expertise have been instrumental in shaping the functionality "
          "and implementation of the system.")
doc.add_paragraph()
doc.add_paragraph()
cp(doc, "PATEL KRISH VIPULBHAI (IT-087)", sz=12, bold=True,
   align=WD_ALIGN_PARAGRAPH.LEFT, space_after=4)
cp(doc, "PATEL PREM BHARATKUMAR (IT-088)", sz=12, bold=True,
   align=WD_ALIGN_PARAGRAPH.LEFT, space_after=4)

chapter_break(doc)

# -----------------------------------------------------------------------
# TABLE OF CONTENTS (static — user can replace with Word's auto-TOC)
# -----------------------------------------------------------------------
heading(doc, "TABLE OF CONTENTS", level=1)
toc_entries = [
    ("1", "Introduction", "1"),
    ("1.1", "Project Details", "1"),
    ("1.2", "Purpose", "2"),
    ("1.3", "Scope", "3"),
    ("1.4", "Objectives", "4"),
    ("1.5", "Technology and Literature Review", "5"),
    ("2", "Project Management", "6"),
    ("2.1", "Feasibility Study", "6"),
    ("2.2", "Project Planning", "8"),
    ("3", "System Requirements Study", "10"),
    ("3.1", "Study of Current System", "10"),
    ("3.2", "Problems and Weaknesses", "11"),
    ("3.3", "User Characteristics", "11"),
    ("3.4", "Hardware and Software Requirements", "12"),
    ("3.5", "Constraints", "13"),
    ("4", "System Analysis", "14"),
    ("4.1", "Functional Requirements", "14"),
    ("4.2", "Non-Functional Requirements", "17"),
    ("4.3", "Features of New System", "18"),
    ("5", "System Design", "20"),
    ("5.1", "Use Case Diagram", "20"),
    ("5.2", "Class Diagram", "21"),
    ("5.3", "Sequence Diagram", "22"),
    ("5.4", "Activity Diagram", "23"),
    ("6", "Implementation Planning", "24"),
    ("7", "Testing", "26"),
    ("8", "Conclusion and Future Scope", "28"),
    ("9", "References", "30"),
]
for num, title, page in toc_entries:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(4)
    indent_level = len(num.split(".")) - 1
    p.paragraph_format.left_indent = Pt(indent_level * 24)
    label = f"{num}   {title}"
    tab = "\t" * (5 - indent_level)
    r = p.add_run(f"{label}{tab}{page}")
    r.font.name = "Times New Roman"
    r.font.size = Pt(12)
    if indent_level == 0:
        r.font.bold = True

chapter_break(doc)

# -----------------------------------------------------------------------
# CHAPTER 1: INTRODUCTION
# -----------------------------------------------------------------------
heading(doc, "Chapter 1: INTRODUCTION", level=1)

heading(doc, "1.1  Project Details", level=2)
body(doc, "MediScript is a full-stack web application designed to digitize and streamline hospital "
          "operations. The system manages four primary stakeholders \u2014 Patients, Doctors, Receptionists, "
          "and Pharmacists \u2014 through dedicated role-based dashboards.")
body(doc, "The system enables patients to book appointments online, doctors to write digital prescriptions, "
          "receptionists to manage appointment flow and patient queues, and pharmacists to issue medicines "
          "and generate bills. A unique feature automatically sends a professionally generated PDF bill to "
          "the patient\u2019s WhatsApp number after billing.")
body(doc, "A scheduler running every 5 minutes automatically sends WhatsApp reminder notifications to "
          "patients 1 day before and 1 hour before their scheduled appointment.")
body(doc, "The application is developed using:")
bullet(doc, "Frontend: React.js (v18), React Router v6, Axios, Vanilla CSS, Vite")
bullet(doc, "Backend: Node.js, Express.js, bcrypt, Multer, CORS, Body-Parser")
bullet(doc, "Automation: whatsapp-web.js (WhatsApp PDF + reminders), pdfkit (PDF generation)")
bullet(doc, "Database: MySQL (mediscript_db)")

heading(doc, "1.2  Purpose", level=2)
body(doc, "The purpose of MediScript is to replace paper-based hospital workflows with a secure, "
          "interactive, and efficient digital platform. It eliminates manual appointment booking, "
          "paper prescriptions prone to loss and misreading, and disconnected workflows between departments.")
body(doc, "Specific purposes include:")
bullet(doc, "Provide role-based login for Patients, Doctors, Receptionists, and Pharmacists.")
bullet(doc, "Enable patients to book and track appointments online.")
bullet(doc, "Allow doctors to write structured digital prescriptions.")
bullet(doc, "Automate pharmacy billing with automatic WhatsApp PDF delivery.")
bullet(doc, "Send automated WhatsApp appointment reminders to reduce no-shows.")

heading(doc, "1.3  Scope", level=2)
body(doc, "MediScript is scoped to serve the internal operations of a single hospital. The system covers:")
heading(doc, "Patient Features:", level=3)
bullet(doc, "Online appointment booking with real-time slot availability.")
bullet(doc, "View prescriptions, medical reports, and pharmacy bills.")
bullet(doc, "Receive WhatsApp appointment reminders and pharmacy bill PDF.")
heading(doc, "Doctor Features:", level=3)
bullet(doc, "View daily patient queue and weekly schedule.")
bullet(doc, "Conduct patient sessions: write diagnosis, structured prescriptions, and request lab tests.")
bullet(doc, "View patient history across all previous visits.")
heading(doc, "Receptionist Features:", level=3)
bullet(doc, "Confirm or reject appointment bookings.")
bullet(doc, "Check-in patients on arrival and manage the queue.")
bullet(doc, "Register new patients and search existing patients.")
bullet(doc, "Initiate reschedule negotiations with patients.")
heading(doc, "Pharmacist Features:", level=3)
bullet(doc, "View unbilled prescriptions and verify medicine quantities.")
bullet(doc, "Generate bills with auto-calculation of medicine packets.")
bullet(doc, "Manage the hospital medicine catalogue.")
bullet(doc, "View billing analytics: revenue trends, top medicines, payment method breakdown.")

heading(doc, "1.4  Objectives", level=2)
body(doc, "The primary objectives of MediScript are:")
objectives = [
    "Provide an online appointment booking system for patients.",
    "Implement a role-based login system with secure access control.",
    "Enable doctors to write structured digital prescriptions.",
    "Automate medicine quantity and billing calculations for pharmacists.",
    "Allow receptionists to manage appointment confirmations and patient queues.",
    "Provide patients with access to their appointments, prescriptions, medical reports, and pharmacy bills.",
    "Automatically generate a professional PDF of each pharmacy bill and send it to the patient\u2019s WhatsApp.",
    "Automatically send WhatsApp appointment reminder notifications to patients 1 day and 1 hour before their appointment.",
    "Display doctor and patient profile images across dashboards.",
    "Maintain a complete digital record of all hospital activities.",
    "Provide pharmacists with billing analytics: revenue trends, top medicines, payment breakdowns.",
]
for i, obj in enumerate(objectives, 1):
    bullet(doc, f"{i}. {obj}")

heading(doc, "1.5  Technology and Literature Review", level=2)
body(doc, "MediScript uses the following modern web technologies:")
tech = [
    ("Frontend", "React.js (v18)", "Component-based SPA development"),
    ("Frontend", "React Router v6",  "Client-side navigation (no page reloads)"),
    ("Frontend", "Axios",            "HTTP requests to backend API"),
    ("Frontend", "Vanilla CSS",      "Custom styling, gradients, layouts"),
    ("Frontend", "Vite",             "Build tool and dev server"),
    ("Backend",  "Node.js",          "JavaScript runtime environment"),
    ("Backend",  "Express.js (v5)",  "RESTful API framework"),
    ("Backend",  "bcrypt",           "Password hashing for security"),
    ("Backend",  "Multer",           "File upload handling (images/reports)"),
    ("Backend",  "whatsapp-web.js",  "Auto-sends PDF bills and reminders via WhatsApp"),
    ("Backend",  "pdfkit",           "PDF bill generation in memory"),
    ("Database", "MySQL",            "Relational database management"),
]
for layer, tech_name, purpose in tech:
    bullet(doc, f"{tech_name} ({layer}): {purpose}")

chapter_break(doc)

# -----------------------------------------------------------------------
# CHAPTER 2: PROJECT MANAGEMENT
# -----------------------------------------------------------------------
heading(doc, "Chapter 2: PROJECT MANAGEMENT", level=1)

heading(doc, "2.1  Feasibility Study", level=2)

heading(doc, "Technical Feasibility", level=3)
body(doc, "The project is technically feasible as it uses well-established web technologies. "
          "React.js is one of the most widely used frontend frameworks. Node.js and Express.js "
          "are industry-standard for building RESTful APIs. MySQL is a proven relational database. "
          "whatsapp-web.js and pdfkit are mature libraries actively maintained on npm.")

heading(doc, "Operational Feasibility", level=3)
body(doc, "The system is designed to be user-friendly for all roles. Role-specific dashboards "
          "reduce the learning curve. The system automates repetitive tasks such as bill generation, "
          "PDF creation, WhatsApp delivery, and appointment reminders, reducing manual workload significantly.")

heading(doc, "Economic Feasibility", level=3)
body(doc, "MediScript uses entirely open-source technologies with no licensing fees. The project "
          "can be hosted on affordable cloud providers. The reduction in paper-based processes, "
          "missed appointments, and manual billing errors provides clear economic benefits.")

heading(doc, "Time Schedule Feasibility", level=3)
body(doc, "Development was structured in four phases:")
bullet(doc, "Phase 1: User authentication, role-based routing, and profile management.")
bullet(doc, "Phase 2: Appointment booking, patient queue, and doctor session modules.")
bullet(doc, "Phase 3: Pharmacy billing, PDF generation, and WhatsApp integration.")
bullet(doc, "Phase 4: Testing, bug fixes, analytics dashboard, and deployment.")

heading(doc, "2.2  Project Planning", level=2)
heading(doc, "Development Approach", level=3)
body(doc, "The project follows an incremental development approach. Each module was built and tested "
          "independently before integration. Feedback from testing each module guided improvements in "
          "subsequent modules.")

heading(doc, "Project Plan", level=3)
steps = [
    "Requirement Gathering \u2013 Identified roles, features, and database schema.",
    "UI/UX Design \u2013 Designed dashboards for all four user roles.",
    "Backend Development \u2013 Set up Express.js server with 40+ API endpoints.",
    "Frontend Development \u2013 Implemented role-specific React dashboards.",
    "Integration \u2013 Connected frontend to backend APIs, WhatsApp, and PDF generation.",
    "Testing \u2013 Comprehensive manual functional testing for all modules.",
    "Deployment \u2013 Configured for local/server deployment.",
]
for s in steps:
    bullet(doc, s)

chapter_break(doc)

# -----------------------------------------------------------------------
# CHAPTER 3: SYSTEM REQUIREMENTS STUDY
# -----------------------------------------------------------------------
heading(doc, "Chapter 3: SYSTEM REQUIREMENTS STUDY", level=1)

heading(doc, "3.1  Study of Current System", level=2)
body(doc, "Traditional hospital workflows rely on manual, paper-based processes. Appointment booking "
          "requires the patient to physically visit or call. Prescriptions are handwritten and prone to "
          "errors, loss, and misreading. There is no shared digital platform between doctors, receptionists, "
          "and pharmacists, leading to disconnected operations.")

heading(doc, "3.2  Problems and Weaknesses of Current System", level=2)
problems = [
    "Manual appointment booking \u2014 patients must physically visit or call.",
    "Paper prescriptions \u2014 prone to loss, misreading, and forgery.",
    "No real-time appointment status tracking for patients.",
    "No digital medicine billing \u2014 pharmacists calculate bills manually.",
    "Disconnected departments \u2014 no shared data source.",
    "No patient medical history access for doctors during consultations.",
    "No digital billing communication \u2014 patients do not receive their bills digitally.",
    "No appointment reminders \u2014 patients miss appointments leading to wasted doctor time.",
]
for p_text in problems:
    bullet(doc, p_text)

heading(doc, "3.3  User Characteristics", level=2)
roles = [
    ("Patient", "End-users who book appointments, view prescriptions, and receive WhatsApp bills and reminders."),
    ("Doctor",  "Medical professionals who conduct patient sessions and write digital prescriptions."),
    ("Receptionist", "Hospital staff who confirm appointments, manage queues, and register patients."),
    ("Pharmacist",   "Staff who verify prescriptions, generate bills, and manage the medicine catalogue."),
]
for role, desc in roles:
    heading(doc, role, level=3)
    body(doc, desc)

heading(doc, "3.4  Hardware and Software Requirements", level=2)
heading(doc, "Hardware Requirements:", level=3)
bullet(doc, "Processor: Intel Core i5 or equivalent")
bullet(doc, "RAM: Minimum 8 GB")
bullet(doc, "Storage: At least 20 GB of free disk space")
bullet(doc, "Internet Connection: Required (minimum 5 Mbps)")

heading(doc, "Software Requirements:", level=3)
bullet(doc, "Backend: Node.js v18+, Express.js")
bullet(doc, "Frontend: React.js v18, Vite")
bullet(doc, "Database: MySQL 8.0")
bullet(doc, "Development Tools: Visual Studio Code, MySQL Workbench, Postman")
bullet(doc, "Operating System: Windows 10/11, Linux (Ubuntu), or macOS")

heading(doc, "3.5  Constraints", level=2)
constraints = [
    ("Technical",    "WhatsApp client requires a QR scan on first run. Server must stay running for reminders to fire."),
    ("Security",     "User passwords are stored as bcrypt hashes. Protected routes block unauthorized access."),
    ("Performance",  "MySQL query performance depends on proper indexing. Large image uploads are handled by Multer."),
    ("Development",  "Single-server architecture hosts both API and WhatsApp client, requiring a persistent process."),
]
for cat, text in constraints:
    heading(doc, f"{cat} Constraints:", level=3)
    body(doc, text)

chapter_break(doc)

# -----------------------------------------------------------------------
# CHAPTER 4: SYSTEM ANALYSIS
# -----------------------------------------------------------------------
heading(doc, "Chapter 4: SYSTEM ANALYSIS", level=1)

heading(doc, "4.1  Functional Requirements", level=2)
funcs = [
    ("R1: User Authentication",
     "Secure registration and login with role selection (Patient, Doctor, Receptionist, Pharmacist). "
     "bcrypt password hashing with salt rounds of 10. Session managed via localStorage and React Context API. "
     "Protected routes redirect unauthorized users to home."),
    ("R2: Appointment Management",
     "Patients browse doctors by specialization, view profile images, and select available time slots. "
     "Real-time slot blocking prevents double-booking (enforced by UNIQUE constraint in MySQL). "
     "Receptionists confirm or reject appointments. Status tracking: Pending \u2192 Confirmed/Rejected \u2192 Completed. "
     "Reschedule negotiation allows multi-step back-and-forth between patient and receptionist."),
    ("R3: WhatsApp Appointment Reminders",
     "A background scheduler runs every 5 minutes. Sends a WhatsApp text message 1 day before and "
     "1 hour before each Confirmed/Pending appointment. Each reminder sent only once per appointment "
     "(tracked by reminder_1day_sent and reminder_1hour_sent columns)."),
    ("R4: Patient Queue Management",
     "Receptionist checks in patients on arrival. Status moves: Waiting \u2192 In Session \u2192 Completed. "
     "Doctor sees a live queue of confirmed patients for the current day."),
    ("R5: Doctor Patient Session",
     "Doctor selects a patient from the day\u2019s queue. Records: diagnosis, structured prescription (medicines "
     "with morning/afternoon/night dosage, duration), notes, and requested lab tests. "
     "Medicines autocomplete from the pharmacy catalogue. Appointment is marked Completed after session ends."),
    ("R6: Pharmacy Billing + WhatsApp PDF",
     "Pharmacist opens a prescription. Quantity is auto-calculated: units/day \u00d7 duration, rounded to full packets. "
     "Price auto-fills from medicine catalogue. After clicking Generate Bill: bill is saved to the database, "
     "a professional PDF is generated using pdfkit, and it is automatically sent to the patient\u2019s WhatsApp "
     "as a document via whatsapp-web.js."),
    ("R7: Medicine Catalogue",
     "Pharmacist adds and manages medicines (name and price per packet). Doctor gets autocomplete during "
     "prescribing. Prices auto-populate during billing. Pharmacist can delete medicines."),
    ("R8: Billing Analytics",
     "Revenue trends over time (daily chart), top 10 medicines dispensed, payment method breakdown "
     "(Cash/UPI/Card percentages), and date-range filtering."),
    ("R9: Medical Reports",
     "Patient uploads lab reports and X-rays as PDFs or images. Reports are linked to appointments and "
     "accessible to the doctor during the patient session."),
    ("R10: Profile Management",
     "All users update profile: DOB, phone, address, photo. Patients can also set blood group, allergies, "
     "and insurance. Doctors set specialization, qualification, fee, and consultation hours. "
     "Profile photos are stored in the uploads/ folder and served as static files."),
]
for title, text in funcs:
    heading(doc, title, level=3)
    body(doc, text)

heading(doc, "4.2  Non-Functional Requirements", level=2)
nfrs = [
    ("Performance",   "API responses return within 500 ms under normal load. Appointment auto-reject runs on each API check, not a timed job."),
    ("Security",      "Passwords are stored as bcrypt hashes. Routes are protected by role checks. CORS is configured to restrict API access."),
    ("Reliability",   "WhatsApp errors are logged and do not crash the server. If patient has no phone number, bill is saved and WhatsApp step is silently skipped."),
    ("Scalability",   "MySQL with indexed columns supports high-volume appointment data. Multer handles file uploads efficiently."),
    ("Usability",     "Role-specific dashboards ensure each user sees only their relevant features. Toast notifications provide real-time feedback."),
]
for title, text in nfrs:
    heading(doc, title, level=3)
    body(doc, text)

heading(doc, "4.3  Features of New System", level=2)
features = [
    "Role-Based Dashboards: Separate, secure dashboards for all 4 roles.",
    "Online Appointment Booking: Real-time slot availability from doctor schedule.",
    "Digital Prescriptions: Structured JSON-based prescriptions with dosage details.",
    "Automated WhatsApp PDF Billing: Bill PDF auto-sent to patient\u2019s WhatsApp.",
    "Appointment Reminder Scheduler: WhatsApp reminders at 1-day and 1-hour intervals.",
    "Medicine Catalogue with Autocomplete: Doctors prescribe from a live catalogue.",
    "Billing Analytics Dashboard: Charts for revenue, medicines, and payment methods.",
    "Medical Report Upload: Patients upload and doctors access lab reports.",
    "Profile Image Support: Doctor/patient photos displayed across all relevant pages.",
    "Patient Queue Management: Real-time check-in and status tracking.",
]
for feat in features:
    bullet(doc, feat)

chapter_break(doc)

# -----------------------------------------------------------------------
# CHAPTER 5: SYSTEM DESIGN
# -----------------------------------------------------------------------
heading(doc, "Chapter 5: SYSTEM DESIGN", level=1)

heading(doc, "5.1  Use Case Diagram", level=2)
body(doc, "The use case diagram below shows the interactions between the four user roles "
          "(Patient, Doctor, Receptionist, Pharmacist) and the MediScript system.")
img_path = os.path.join(UML, "use case.png")
if os.path.exists(img_path):
    insert_image(doc, img_path, "Fig 5.1  Use Case Diagram")
else:
    body(doc, f"[Image not found: {img_path}]")

heading(doc, "5.2  Class Diagram", level=2)
body(doc, "The class diagram below illustrates the main entities and their relationships "
          "in the MediScript system, including Users, Appointments, Prescriptions, PharmacyBills, "
          "and related objects.")
img_path = os.path.join(UML, "CLASS.png")
if os.path.exists(img_path):
    insert_image(doc, img_path, "Fig 5.2  Class Diagram")
else:
    body(doc, f"[Image not found: {img_path}]")

chapter_break(doc)

heading(doc, "5.3  Sequence Diagram", level=2)
body(doc, "The sequence diagram below shows the complete flow for booking an appointment, "
          "from the patient selecting a doctor to the receptionist confirming the booking.")
img_path = os.path.join(UML, "book appoinment sequence diagram.png")
if os.path.exists(img_path):
    insert_image(doc, img_path, "Fig 5.3  Sequence Diagram \u2014 Book Appointment")
else:
    body(doc, f"[Image not found: {img_path}]")

chapter_break(doc)

heading(doc, "5.4  Activity Diagram", level=2)
body(doc, "The activity diagram below illustrates the complete pharmacy billing process, "
          "from the pharmacist opening a prescription to the automatic WhatsApp PDF delivery to the patient.")
img_path = os.path.join(UML, "PHARMACY BILLING + WHATSAPP PDF activity diagram.png")
if os.path.exists(img_path):
    insert_image(doc, img_path, "Fig 5.4  Activity Diagram \u2014 Pharmacy Billing + WhatsApp PDF")
else:
    body(doc, f"[Image not found: {img_path}]")

chapter_break(doc)

# -----------------------------------------------------------------------
# CHAPTER 6: IMPLEMENTATION PLANNING
# -----------------------------------------------------------------------
heading(doc, "Chapter 6: IMPLEMENTATION PLANNING", level=1)

heading(doc, "6.1  Implementation Environment", level=2)
env = [
    ("User Environment", "Multi-user, web-based single-page application accessible from any browser."),
    ("Interface Type",   "GUI-based, with role-specific dashboards, real-time toast notifications, and responsive layouts."),
    ("Frontend",         "React.js running on Vite dev server (port 5173). React Router for client-side navigation."),
    ("Backend",          "Express.js running on Node.js (port 5000). 40+ RESTful API endpoints."),
    ("Database",         "MySQL database named mediscript_db with 10 normalized tables."),
    ("Automation",       "whatsapp-web.js client initialized on server startup. pdfkit generates bills in memory."),
]
for name, desc in env:
    heading(doc, name, level=3)
    body(doc, desc)

heading(doc, "6.2  Module Specification", level=2)
modules = [
    "User Authentication Module: Registration, login, bcrypt hashing, protected routing.",
    "Appointment Management Module: Booking, confirmation, rejection, rescheduling, auto-rejection.",
    "Patient Queue Module: Check-in, status progression (Waiting \u2192 In Session \u2192 Completed).",
    "Doctor Session Module: Patient selection, prescription writing, structured medicine dosage.",
    "Pharmacy Billing Module: Quantity calculation, bill generation, pdfkit PDF, WhatsApp send.",
    "WhatsApp Reminder Scheduler: setInterval every 5 minutes, queries for 1-day and 1-hour reminders.",
    "Medicine Catalogue Module: Add/delete medicines, autocomplete in prescriptions, price auto-fill in billing.",
    "Billing Analytics Module: Revenue charts, top medicines, payment method breakdown.",
    "Medical Reports Module: Patient uploads, doctor access during session.",
    "Profile Management Module: DOB, phone, address, photo; doctor specialization; patient medical background.",
]
for m in modules:
    bullet(doc, m)

heading(doc, "6.3  Coding Standards", level=2)
standards = [
    "Variables and functions use camelCase (e.g., bookAppointment, getPatientBills).",
    "React components use PascalCase (e.g., PatientDashboard, IssueMedicines).",
    "Constants use UPPER_CASE_WITH_UNDERSCORES.",
    "Single-responsibility: each route handler in server.js handles exactly one endpoint.",
    "Async/await used throughout for all database queries and WhatsApp operations.",
    "Errors are caught and returned as JSON with appropriate HTTP status codes.",
    "All uploaded files stored in the uploads/ folder and served as static files.",
]
for s in standards:
    bullet(doc, s)

chapter_break(doc)

# -----------------------------------------------------------------------
# CHAPTER 7: TESTING
# -----------------------------------------------------------------------
heading(doc, "Chapter 7: TESTING", level=1)

heading(doc, "7.1  Testing Approach", level=2)
body(doc, "MediScript was tested using comprehensive manual functional testing. Each module was tested "
          "independently before integration testing was performed for cross-module flows (e.g., full "
          "patient journey from appointment to WhatsApp PDF billing).")

heading(doc, "7.2  Test Results", level=2)
test_results = [
    ("Authentication",
     ["Register with all 4 roles \u2014 PASS",
      "Login with wrong password shows error \u2014 PASS",
      "Protected routes block unauthorized users \u2014 PASS",
      "Passwords stored as bcrypt hash (verified in DB) \u2014 PASS"]),
    ("Appointments",
     ["Patient books an available slot \u2014 PASS",
      "Booking a taken slot shows conflict message \u2014 PASS",
      "Receptionist confirms and rejects appointments \u2014 PASS",
      "Auto-reject fires for expired appointments \u2014 PASS",
      "Reschedule negotiation flow works end-to-end \u2014 PASS"]),
    ("WhatsApp Reminders",
     ["1-day reminder sent for appointments next day \u2014 PASS",
      "1-hour reminder sent 55\u201370 min before appointment \u2014 PASS",
      "Duplicate reminders prevented by DB flags \u2014 PASS",
      "Scheduler skips gracefully when WhatsApp client not ready \u2014 PASS"]),
    ("Pharmacy Billing",
     ["Medicine quantities calculated correctly for all M/A/N combinations \u2014 PASS",
      "Grand total computed correctly \u2014 PASS",
      "PDF generated with correct layout and data \u2014 PASS",
      "PDF sent to patient\u2019s WhatsApp as document \u2014 PASS",
      "If no phone number: WhatsApp skipped, bill still saved \u2014 PASS"]),
]
for module, cases in test_results:
    heading(doc, module, level=3)
    for case in cases:
        bullet(doc, case)

heading(doc, "7.3  Testing Types", level=2)
body(doc, "The following testing methodologies were applied:")
bullet(doc, "Black Box Testing: Tested all user-visible features without knowledge of internal code.")
bullet(doc, "White Box Testing: Reviewed SQL queries, API handlers, and WhatsApp logic for correctness.")
bullet(doc, "Integration Testing: Verified full end-to-end flows (book \u2192 confirm \u2192 session \u2192 bill \u2192 WhatsApp PDF).")
bullet(doc, "Edge Case Testing: Tested scenarios like missing phone numbers, duplicate slot bookings, and expired appointments.")

chapter_break(doc)

# -----------------------------------------------------------------------
# CHAPTER 8: CONCLUSION AND FUTURE SCOPE
# -----------------------------------------------------------------------
heading(doc, "Chapter 8: CONCLUSION AND FUTURE SCOPE", level=1)

heading(doc, "8.1  Conclusion", level=2)
body(doc, "MediScript successfully digitizes hospital operations by providing a role-based, integrated "
          "web application for patients, doctors, receptionists, and pharmacists. The system eliminates "
          "paper-based processes, automates communication via WhatsApp, and provides real-time data access "
          "across all hospital departments.")
body(doc, "The WhatsApp integration — both for appointment reminders and for pharmacy bill PDFs — is a "
          "standout feature that delivers significant practical value, ensuring patients never miss "
          "appointments and always receive their bills digitally.")
body(doc, "The system was built entirely with open-source technologies (React.js, Node.js, MySQL) and "
          "demonstrates a complete, production-ready hospital management solution developed as a "
          "Semester 6 project.")

heading(doc, "8.2  Limitations of the Current System", level=2)
limits = [
    "WhatsApp client requires a QR scan on first setup; the server must remain running continuously.",
    "No online payment integration for appointment fees.",
    "No video consultation or telemedicine support.",
    "No mobile app; accessible only via web browser.",
    "Single-hospital scope; no multi-branch or multi-hospital support.",
]
for lim in limits:
    bullet(doc, lim)

heading(doc, "8.3  Future Enhancements", level=2)
future = [
    "Mobile App: React Native or Flutter app for patients and doctors.",
    "Video Consultation: Integrate WebRTC for telemedicine appointments.",
    "Online Payments: Razorpay or Stripe integration for appointment fee collection.",
    "AI Diagnosis Support: Suggest possible diagnoses to doctors based on symptoms.",
    "Multi-Hospital Support: Expand the platform to manage multiple hospital branches.",
    "Email Notifications: Supplement WhatsApp reminders with email alerts.",
    "Patient Portal App: Dedicated patient smartphone app for a smoother experience.",
]
for enh in future:
    bullet(doc, enh)

chapter_break(doc)

# -----------------------------------------------------------------------
# CHAPTER 9: REFERENCES
# -----------------------------------------------------------------------
heading(doc, "REFERENCES", level=1)
refs = [
    "React.js Documentation \u2013 https://react.dev/",
    "Node.js Documentation \u2013 https://nodejs.org/en/docs/",
    "Express.js Documentation \u2013 https://expressjs.com/",
    "MySQL Documentation \u2013 https://dev.mysql.com/doc/",
    "whatsapp-web.js Documentation \u2013 https://wwebjs.dev/",
    "pdfkit Documentation \u2013 http://pdfkit.org/",
    "python-docx Documentation \u2013 https://python-docx.readthedocs.io/",
    "Dharmsinh Desai University \u2013 https://www.ddu.ac.in/",
]
for ref in refs:
    cp(doc, ref, sz=12, align=WD_ALIGN_PARAGRAPH.LEFT, space_after=8)

# -----------------------------------------------------------------------
# SAVE
# -----------------------------------------------------------------------
if os.path.exists(OUT):
    try:
        os.remove(OUT)
    except:
        pass

doc.save(OUT)
print(f"\n✅ Report saved: {OUT}")
print(f"   Paragraphs: {len(doc.paragraphs)}")
