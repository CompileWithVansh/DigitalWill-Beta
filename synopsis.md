

DIGITALWILL 

PROJECT SYNOPSIS
OF MINOR PROJECT

Submitted in partial fulfillment of the requirements for the award of the degree of
Bachelor of Technology in Computer Science & Engineering

SUBMITTED BY
ROHAN KES HRI
ROLL NO. 2310303250
Vansh Gupta
ROLL NO. __________
Bhumi Agrawal
ROLL NO. __________





17 August 2026

SUBMITTED TO

DEPARTMENT OF COMPUTER SCIENCE & ENGINEERING

INVERTIS UNIVERSITY
Bareilly-Lucknow National Highway NH-24, Bareilly 243123
INDEX
S. No.	Particulars	Page No.
1	Introduction	1
2	Feasibility Study	2
3	Methodology / Planning of Work	3
4	Facilities Required for Proposed Work	4
5	Bibliography	5

 
NOTATIONS / NOMENCLATURE
Abbreviation / Term	Description
AI	Artificial Intelligence
API	Application Programming Interface
AES	Advanced Encryption Standard
JWT	JSON Web Token
TLS	Transport Layer Security
NLP	Natural Language Processing
ML	Machine Learning
REST	Representational State Transfer
SQL	Structured Query Language
UI	User Interface
DB	Database
MFA	Multi-Factor Authentication
OTP	One-Time Password
FastAPI	Python-based web framework for building APIs
Dead Man's Switch	Mechanism that performs predefined actions after prolonged inactivity and verification
Digital Vault	Secure storage for sensitive digital information
Trusted Contact	Person selected by the user to participate in the verification process
Digital Legacy	A person's digital accounts, information, assets, and online presence managed after death or prolonged inactivity

 
1. Introduction
The rapid growth of the digital world has made digital accounts and online information an important part of everyday life. People now use email, social media, cloud storage, digital payment platforms, online subscriptions, and other digital services to store personal, financial, and professional information. As a result, a person may leave behind a significant amount of digital information that can become difficult for family members to access or manage after their death or prolonged absence.
Unlike physical assets, digital assets are usually managed separately by different service providers. Each platform has its own policies and procedures, and there is no single system through which a user can plan what should happen to all of their digital assets. This can lead to the loss of important documents, personal memories, financial information, and other valuable digital content. The DigitalWill project is proposed to address this gap by providing a centralized platform for planning and managing a user's digital legacy.
DigitalWill is a web-based application that allows users to create digital legacy instructions according to their personal preferences. A user can maintain information about their digital assets, store selected sensitive information in a secure digital vault, create rules for different assets, and add trusted contacts. The system is designed around the concept of a Dead Man's Switch, where the user's activity is periodically checked. If the user becomes inactive for an extended period, the system begins a verification process instead of immediately executing the stored instructions.
The verification process is an important part of the proposed system. If the user does not respond to the initial activity check, notifications can be sent through multiple channels such as email, SMS, and WhatsApp. Trusted contacts can then be asked to confirm the user's situation. A safety period is included before execution so that the process can be stopped if the inactivity is temporary or the trigger occurs by mistake.
Security is another major focus of the project because the system may handle sensitive information. The proposed architecture uses AES-256 encryption for protecting stored vault data and TLS 1.3 for secure communication. A zero-knowledge approach is also proposed for the digital vault so that sensitive user content is protected from unauthorized access, including access by platform administrators.
The proposed technology stack consists of React.js and Tailwind CSS for the frontend, Python with FastAPI for backend development, and PostgreSQL for database management. APScheduler is proposed for scheduled activity checks and automated tasks. Email, SMS, and WhatsApp notifications can be handled using services such as SMTP/SendGrid and Twilio/MSG91. Authentication is proposed using JWT tokens and bcrypt.
The project also proposes the use of Artificial Intelligence and Machine Learning for additional functionality. An Isolation Forest model can be used to identify unusual inactivity patterns from user activity data. An AI-based letter-writing feature is proposed to help users create personalized farewell messages, while NLP-based sentiment analysis can be used as an additional safety-related feature for stored messages.
Some important technical concepts used in the project include Digital Legacy, Dead Man's Switch, Trusted Contact Verification, Digital Vault, AES-256 Encryption, Zero-Knowledge Architecture, Anomaly Detection, and Staged Execution. Together, these concepts form the technical foundation of DigitalWill.
Overall, DigitalWill aims to provide a secure and organized way for individuals to plan the management of their digital information. The project combines web development, database management, cybersecurity, automation, and artificial intelligence to address the growing need for digital legacy management.


























2. Feasibility Study
The feasibility study is an important initial step in software engineering that determines whether a proposed project can be developed successfully. The feasibility of the DigitalWill project is evaluated from technical, operational, economic, and practical perspectives.
Technical Feasibility
DigitalWill is technically feasible because it can be developed using commonly available technologies. The frontend can use React.js and Tailwind CSS, while Python with FastAPI can handle backend services and business logic. PostgreSQL can manage data, and APScheduler can handle scheduled inactivity checks. Security can be implemented using AES-256 encryption, TLS 1.3, JWT authentication, and bcrypt.
Operational Feasibility
The project is operationally feasible because users can define instructions for their digital assets and select trusted contacts. The workflow includes periodic activity checks, multi-channel notifications, trusted contact verification, and a safety period before any action is performed. This reduces accidental execution and makes the system practical for users.
Economic Feasibility
The project can be developed with relatively low initial infrastructure costs because it mainly uses open-source technologies and commonly available cloud services. The proposed stack includes Python, React.js, PostgreSQL, and existing communication and AI APIs. A working prototype can therefore be developed without specialized hardware or large infrastructure investment.
Need and Significance
The need for DigitalWill comes from the increasing amount of digital information maintained by individuals and the lack of a unified system for managing it after death or prolonged inactivity. Existing solutions are generally limited to individual platforms and do not provide a single solution for different digital assets.
The project is significant because it gives users greater control over their digital legacy and reduces the risk of permanent loss of important digital information. It also combines cybersecurity, automation, and AI-based features in one platform.
Conclusion
Based on the technical, operational, and economic considerations, DigitalWill is feasible as a software prototype and academic project. Advanced features such as legal integration and direct platform API integration can be considered for future development.




3. Methodology / Planning of Work
The DigitalWill project will be developed through a systematic software development process. The following steps will be followed to achieve the objectives of the project:
1.	Requirement Analysis: Identify the functional and security requirements, including user registration, digital asset management, secure vault, rules, trusted contacts, inactivity monitoring, and notifications.
2.	System Design: Design the system architecture, database structure, user interface, and workflow. The database will manage users, assets, rules, trusted contacts, activity records, and vault metadata.
3.	Frontend Development: Develop the user interface using React.js and Tailwind CSS, including the dashboard, asset management, rule configuration, secure vault, and trusted contact modules.
4.	Backend Development: Develop REST APIs using Python and FastAPI to manage authentication, business logic, user activity, asset rules, notifications, and system operations. PostgreSQL will be used as the database.
5.	Security Implementation: Implement AES-256 encryption, secure authentication, access control, and protected communication to safeguard sensitive user information.
6.	Inactivity Monitoring: Implement the Dead Man's Switch using a scheduler. If the user does not respond, the system will send notifications and involve trusted contacts before executing any predefined instructions.
7.	AI Integration: Implement proposed AI features such as anomaly detection for unusual inactivity and personalized farewell-letter generation.
8.	Testing and Deployment: Test individual modules and the complete workflow for functionality, security, and reliability. After successful testing, the system will be deployed and documented.
Development Flow:
Requirement Analysis → System Design → Development → Security → Monitoring → AI Integration → Testing → Deployment








4. Facilities Required for Proposed Work
The following hardware and software facilities will be required for the development and testing of the DigitalWill project.
Hardware Requirements
•	Computer/Laptop with a modern processor.
•	Minimum 8 GB RAM.
•	Minimum 256 GB storage.
•	Stable Internet connection for development, APIs, cloud services, and testing.
Software Requirements
•	Operating System: Windows/Linux/macOS
•	Frontend: React.js, Tailwind CSS
•	Backend: Python 3, FastAPI
•	Database: PostgreSQL
•	Authentication: JWT, bcrypt
•	Scheduler: APScheduler
•	Security: Python Cryptography library, AES-256
•	Communication: SMTP/SendGrid, Twilio/MSG91
•	AI/ML: Scikit-learn, OpenAI/Claude API, HuggingFace Transformers
•	Development Tools: Visual Studio Code, Git, GitHub, and a modern web browser.
These facilities are sufficient for developing, testing, and deploying the proposed DigitalWill prototype.










5. Bibliography
1.	React.js Documentation – Reference material for developing the frontend and interactive user interface of the DigitalWill application.
2.	FastAPI Documentation – Reference for developing REST APIs and backend services using Python.
3.	PostgreSQL Documentation – Reference for database design, data storage, queries, and database management.
4.	Python Cryptography Documentation – Reference for implementing encryption and protecting sensitive digital vault data.
5.	Scikit-learn Documentation – Reference for implementing machine learning techniques such as Isolation Forest for anomaly detection.
6.	Hugging Face Transformers Documentation – Reference for natural language processing and sentiment analysis.
7.	OWASP Web Security Resources – Reference for understanding secure web application development and common security practices.
8.	Indian Succession Act, 1925 – Reference for understanding the legal background related to succession and inheritance in India.
9.	Google Inactive Account Manager Documentation – Reference for studying existing digital legacy management features and their limitations.
10.	Apple Legacy Contact Documentation – Reference for understanding existing digital legacy features provided by major technology platforms.
11.	Facebook Memorialization Resources – Reference for studying existing approaches to managing accounts after a user's death.
These resources were referred to for understanding the project domain, existing solutions, software technologies, security practices, and digital legacy management concepts.

