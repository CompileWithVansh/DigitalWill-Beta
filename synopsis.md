A Project Report On

DigitalWill
Securing Your Digital Legacy

Submitted in partial fulfillment of the requirements
for the degree of Bachelor of Technology
in Computer Science & Engineering


Under the Guidance of

INVERTIS UNIVERSITY
Bareilly, Uttar Pradesh 

Submitted By:
Bhumi Agarwal
Rohan Keshri
Vansh Gupta
Shraddha Agarwal
Palaksh Rastogi



 
ACKNOWLEDGEMENT  

We would like to express our deepest gratitude to all those who supported us in the conceptualization and development of this project synopsis. We are sincerely thankful to our esteemed institution INVERTIS UNIVERSITY for providing us the platform and opportunity to explore innovative ideas in the domain of computer science.

We extend our heartfelt thanks to our faculty guide for their continuous encouragement, constructive feedback, and invaluable mentorship. Their academic insights have been instrumental in shaping the idea of DigitalWill into a well-structured, research-oriented project proposal.

We are also grateful to our parents, friends, and peers for their moral support throughout this journey. Their belief in our vision gave us the confidence to pursue an unexplored and socially meaningful problem.













Bhumi Agarwal
Rohan Keshri
Vansh Gupta
Shraddha Agarwal
Palaksh Rastogi
 
PROJECT SPECIFICATION

1. Introduction
1.1 Background
In the digital era of 2026, every individual maintains an extensive online presence — social media profiles, cloud storage, digital wallets, email accounts, subscription services, and cryptocurrency holdings. Unlike physical assets, which are governed by well-established legal frameworks for inheritance, digital assets exist in a legal and technical vacuum with no automatic succession mechanism.

When a person passes away, their digital life does not end automatically. Platforms like Instagram, Google, and Paytm continue to exist in limbo — inaccessible to family members yet consuming server resources. There is currently no unified, user-friendly system that allows individuals to plan, manage, and execute their digital legacy in a structured and secure manner — especially in the Indian context.
1.2 Purpose
DigitalWill is a proposed web application that enables individuals to define and automate the management of their digital assets after inactivity or death.
1.3 Need of the Study
The need for DigitalWill arises from three critical gaps in the current digital ecosystem:
•	No unified digital legacy solution exists in India
•	Platform-specific tools are limited and unknown
•	Growing digital economy lacks succession mechanisms
•	Families face emotional and financial loss
1.4 Scope of the Project Idea
This synopsis presents the conceptual design and proposed architecture of DigitalWill — a platform targeting individual users across India who wish to safeguard their digital legacy. The project idea covers the full lifecycle of digital estate management: from rule creation and vault storage to smart activity monitoring, trusted contact verification, and automated will execution.
 
2. Problem Identification and Problem Formulation
2.1 Core Problem

When a person passes away, their digital presence continues to exist, but remains inaccessible to their family. This results in the loss of valuable financial assets, personal data, and memories, creating a significant and growing problem in India's rapidly expanding digital ecosystem.


Real-World Scenario
A 25-year-old resident of Agra dies in a road accident. He had ₹15,000 in his Paytm wallet, 4,000 irreplaceable family photos on Google Photos, heartfelt unsent letters saved in his Notes app, and three years of memories on Instagram. His family knows he has passed away — but Instagram, Google, and Paytm do not. The family contacts each platform individually, submits death certificates, waits months — and still gets rejected. The Paytm balance expires. Google deletes the account after two years of inactivity. The letters are never read. This is not an isolated incident — it happens to millions of families every year.

2.2 Related Problems
•	Digital wallets (Paytm, PhonePe) and cryptocurrency holdings have no legal nominee system — balances are permanently lost.
•	Social media accounts of deceased users become 'digital ghosts' — Facebook alone has an estimated 30 million inactive dead profiles still publicly visible and vulnerable to hacking.
•	Families are forced to individually approach each platform with legal documentation, a process that is slow, costly, and often unsuccessful.
•	Subscription services continue charging linked family cards even after account holder's death.
•	Private messages, journals, voice notes — the most personal digital content — are permanently inaccessible to the family.


2.3 Existing Solutions and Their Limitations

Platform / Solution	What They Offer	Limitation
Google Inactive Account Manager	Designate a contact after inactivity	Hidden deep in settings; very few users know it exists
Apple Legacy Contact	One trusted contact can request account access	Added only in 2021; only one contact; Apple may still deny
Facebook Memorialization	Freezes account as a memorial page	Family gets no data, no photos, no messages
Bank Nominee System	Legal successor for bank account	Only covers bank money — not digital wallets or crypto
No Indian Unified Platform	—	No single solution covers all digital assets for Indian users

2.4 Problem Statement
There exists no unified, accessible, and secure system that allows ordinary Indian citizens to plan and automate the management of their digital assets after death — resulting in financial loss, emotional distress, and permanent data loss for millions of families every year.

3. Objective of Study
3.1 Broad Objective
To design and propose a comprehensive, secure, and user-friendly web application that enables individuals to create, manage, and automate their digital legacy — ensuring that their digital assets are transferred, preserved, or deleted according to their personal wishes after they are no longer active.
3.2 Specific Objectives
1.	To identify the specific gaps in existing digital estate management tools and establish the need for a unified Indian solution.
2.	To design a Dead Man's Switch mechanism that intelligently monitors user activity through adaptive, non-intrusive pings and triggers the will only after multi-layer human verification.
3.	To propose a rule-based system that allows users to define plain-English instructions for each of their digital assets — email, social media, wallets, photos, and credentials.
4.	To design a secure, AES-256 encrypted digital vault for storing sensitive information such as farewell messages, passwords, and private documents.
5.	To incorporate an Artificial Intelligence layer — including anomaly detection for unusual inactivity and an AI-powered letter writer — to enhance the intelligence and emotional depth of the platform.
6.	To design a Trusted Contact Verification system ensuring that no action executes without explicit human confirmation, eliminating the risk of false triggers.
7.	To evaluate the feasibility of the proposed system as a real-world startup product addressing an underserved market of 600 million+ Indian digital users.
4. Hypothesis
The following assumptions form the foundation of the DigitalWill project concept:

•	A significant percentage of digitally active Indian users are unaware of any mechanism to manage their digital assets after death, and would adopt a simple, trustworthy platform if made available.
•	A multi-layer verification system — combining adaptive inactivity pings across three channels (Email, SMS, WhatsApp) with trusted contact confirmation and a minimum 120-day wait period — can reduce the probability of false triggering to near zero.
•	Users will prefer a flexible, user-controlled ping frequency (3 months, 6 months, or annually) over a fixed monthly reminder system, making the platform less intrusive and more sustainable for long-term use.
•	An AI-powered letter writer that generates personalized farewell messages from user-provided bullet points will significantly improve user engagement and emotional value of the platform.
•	A slow, staged execution pipeline (letters first, account deletion last) combined with an emergency abort code will provide sufficient safety for users who experience temporary inactivity due to illness, travel, or device failure.
•	The proposed system is technically feasible using existing open-source and affordable technology stacks (Python, React.js, PostgreSQL, AES-256, Twilio, OpenAI API) without requiring specialized hardware or large infrastructure investment.
 
5. Scope of Study
5.1 What This Project Covers
•	Individual digital asset planning for Indian users across all age groups.
•	Management of social media accounts, email accounts, cloud storage, digital wallets, and cryptocurrency credentials.
•	Secure storage of farewell letters, passwords, and private documents in an encrypted vault.
•	Intelligent, adaptive inactivity monitoring with user-defined ping frequency.
•	Multi-channel notification delivery via Email, SMS, and WhatsApp.
•	AI-assisted features: anomaly detection for unusual inactivity, personalized letter writing, and smart rule suggestions.
•	Human-verified execution through a Trusted Contact voting system.
5.2 Target Users
User Group	Why They Need DigitalWill
Young professionals (22-40)	Have active social media, digital wallets, and cloud storage with no succession plan
Senior citizens (60+)	More likely to want to leave organized digital messages and credentials to family
Freelancers & content creators	Have monetized accounts, PayPal/UPI earnings, and subscriber communities to manage
Crypto investors	Hold assets with no physical paper trail — private keys must be securely passed on
General Indian households	Families affected by sudden death with no access to deceased member's digital accounts


6. Proposed Solution and System Architecture
6.1 How DigitalWill Works
DigitalWill operates on the principle of a Dead Man's Switch — a well-established security concept used in military and safety-critical systems. The system continuously monitors whether the user is active. If the user becomes inactive for an extended, verified period, the system executes the user's pre-defined digital will.

Step	Action	Detail
1	User Registration & Setup	User creates account, sets rules in plain English, uploads vault content
2	Adaptive Ping System	App sends 'Are you okay?' ping every 3/6/12 months (user's choice)
3	Multi-Channel Alerts	If no response: Email → SMS → WhatsApp across different devices
4	Trusted Contact Notification	Family/friends asked to confirm. One 'NO' pauses execution for 60 days
5	120-Day Safety Window	Minimum 4 months must pass with zero response across all channels
6	Emergency Abort	User can abort at any time via emergency code from any device
7	Staged Execution	Letters sent Day 1, passwords Day 7, data archived Day 30, accounts deleted Day 60

7. Data Collection
7.1 Primary Data Sources (Proposed)
•	User-provided data: Digital asset inventory, vault content, farewell messages, trusted contact details, and rule configurations entered directly by the user.
•	Behavioral data: User login timestamps, ping response history, and access patterns — used by the AI anomaly detection module.
•	Trusted contact responses: Confirmation or denial votes from designated family members or friends upon receiving inactivity alerts.
7.2 Secondary Data Sources
•	Published statistics on India's digital economy (IAMAI, RBI Digital Payment Reports, Statista) to establish the scale of the problem.
•	Academic research on digital estate management, dead man's switch mechanisms, and AES-256 encryption standards.
•	Case studies of platform-specific tools: Google Inactive Account Manager (2013), Apple Legacy Contact (2021), Facebook Memorialization — to benchmark limitations.
•	Legal documentation on Indian succession laws (Indian Succession Act, 1925) to identify the absence of digital asset coverage.
7.3 Data Privacy and Security Approach
All user data in the proposed system will be encrypted using AES-256 at rest and TLS 1.3 in transit. The vault will be designed on a zero-knowledge architecture — meaning even the platform administrators cannot read the stored content. Trusted contact data and user rules will be stored in isolated, access-controlled database schemas.
8. Research Tools Applied
8.1 Proposed Technology Stack
Layer	Technology	Purpose
Frontend	React.js + Tailwind CSS	Interactive dashboard, rule builder UI, responsive design
Backend	Python 3 + FastAPI	REST APIs, business logic, scheduler, will execution engine
Database	PostgreSQL	User data, rules, vault metadata, ping logs, contact records
Encryption	AES-256 (Python cryptography library)	End-to-end encryption of all vault content and credentials
Authentication	JWT Tokens + bcrypt	Secure user authentication and session management
Scheduler	APScheduler (Python)	Automated ping scheduling, adaptive frequency management
Email Delivery	SMTP / SendGrid API	Sending ping alerts and farewell letters via email
SMS & WhatsApp	Twilio API / MSG91	Multi-channel notification delivery and WhatsApp messages
AI - Anomaly Detection	Scikit-learn (Isolation Forest)	Detecting unusual inactivity patterns in user behavior
AI - Letter Writer	OpenAI GPT API / Claude API	Generating personalized farewell letters from user bullet points
AI - Sentiment Analysis	HuggingFace Transformers	Analyzing emotional tone of vault messages as a safety check

8.2 Security Techniques
•	AES-256 Encryption: Industry-standard symmetric encryption for all vault data.
•	Shamir's Secret Sharing (proposed enhancement): Splits the vault decryption key into N parts distributed among trusted contacts — requires M-of-N parts to unlock, preventing single-point compromise.
•	TLS 1.3: All API communications encrypted in transit.
•	Zero-Knowledge Architecture: Platform cannot read user vault content even in case of internal breach.
8.3 Statistical and Analytical Techniques
•	Isolation Forest Algorithm: Unsupervised ML technique for anomaly detection in user activity logs.
•	Logistic Regression: For predicting inactivity risk score based on historical ping response patterns.
•	Natural Language Processing (NLP): For AI letter generation and sentiment analysis of vault content.

9. Future Enhancements
The following enhancements are proposed for post-MVP development phases:
•	Blockchain Death Certificate Verification: Integrating with government APIs or blockchain networks to verify official death certificates — providing a tamper-proof, legally recognized trigger alongside the inactivity-based system.
•	Direct Platform API Integration: Automated account deletion or data export via official APIs of platforms that support it (Google Takeout, Facebook Data Download).
•	Shamir's Secret Sharing: Advanced cryptographic technique to split vault keys among multiple trusted contacts, requiring a majority vote to unlock — enhancing both security and family trust.
•	Mobile Application: iOS and Android apps for easier ping response, vault management, and rule editing on the go.
•	Legal Document Integration: Partnership with digital legal services to create legally binding digital wills that supplement the platform's automated execution.
•	Multi-Language Support: Hindi and regional language interfaces to reach non-English-speaking Indian users — significantly expanding the addressable market.
•	AI Writing Style Learning: The AI letter writer learns from the user's existing writing samples (emails, social posts) to produce letters that authentically sound like the user.


10. Conclusion

DigitalWill addresses one of the most overlooked yet universally relevant problems of the digital age — what happens to our online life after we are gone. As India's digital economy grows exponentially, the gap between digital asset accumulation and digital estate planning widens every year.

The proposed system combines robust security (AES-256 encryption, multi-layer human verification), intelligent automation (Dead Man's Switch, adaptive ping scheduling), and cutting-edge AI (anomaly detection, personalized letter writing) to deliver a solution that is not only technically sophisticated but deeply human in its purpose.

Unlike existing platform-specific tools that are hidden, limited, and unknown to the public, DigitalWill is designed to be the first unified, accessible, and India-specific digital legacy platform — giving every individual complete control over their digital life, even after they are no longer here.


"600 million Indians have a digital life. Almost none have a plan for it. DigitalWill changes that."

