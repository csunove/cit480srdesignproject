import {
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react"
import "./prototype.css"

type Screen = "signup" | "signin" | "verify" | "role" | "profile" | "discover" | "mentor" | "interests" | "student-profile" | "requests" | "student-detail" | "requirements" | "matches" | "conversation" | "how-matching-works"

type AIStateMode = "default" | "loading" | "low-confidence"

type SummaryState = "generated" | "edited" | "approved"

type Availability = {
  days: string[]
  startTime: string
  endTime: string
  timezone: string
}

type Meeting = {
  id: number
  mentor: string
  date: string
  time: string
  status: "Pending" | "Confirmed"
}

type Interest = {
  id: number
  mentor: string
  department: string
  reason: string
  status: "Waiting" | "Accepted" | "Declined" | "Expired"
}

type IconName = "arrow" | "back" | "briefcase" | "calendar" | "check" | "chevron" | "clock" | "close" | "discover" | "edit" | "filter" | "graduation" | "heart" | "location" | "matches" | "message" | "profile" | "requests" | "search" | "send" | "spark" | "target" | "users"

const mentors = [
  {
    name: "Dr. Maya Chen",
    initials: "MC",
    role: "Senior Cloud Architect",
    company: "Northstar Systems",
    location: "Los Angeles, CA",
    availability: "Biweekly",
    experience: "8 years",
    mentored: "12 mentees",
    sessionLength: "45 minutes",
    match: 96,
    confidence: "high" as "high" | "low",
    color: "avatar-green",
    tags: [
      "Cloud architecture",
      "Reliability engineering",
      "Career planning",
      "AWS",
      "Technical portfolios",
    ],
    bio: "I help early-career technologists build confidence, find their specialty, and turn classroom knowledge into real-world impact.",
    generatedSummary:
      "Researches fault-tolerant distributed infrastructure and multi-region failover for civic and public-sector cloud platforms (3 recent IEEE publications).",
    summarySource:
      "Drafted from 3 IEEE Cloud Computing publications (2023–2025)",
    studentPhrase: "making cloud systems more reliable for public services",
    mentorPhrase:
      "fault-tolerant distributed infrastructure for civic platforms",
    concept: "Reliability engineering",
    about: [
      "I’m a cloud architect and educator who believes a good mentor helps you ask better questions—not just find quick answers. My own path into technology wasn’t linear, so I especially enjoy supporting students and career changers.",
      "We’ll set practical goals, build confidence through small wins, and create a cloud architecture portfolio roadmap that feels like yours.",
    ],
    quote:
      "The best mentorship creates the confidence to keep learning long after the session ends.",
  },
  {
    name: "Marcus Johnson",
    initials: "MJ",
    role: "Engineering Manager",
    company: "Lattice Labs",
    location: "Pasadena, CA",
    availability: "Weekly",
    experience: "10 years",
    mentored: "18 mentees",
    sessionLength: "45 minutes",
    match: 92,
    confidence: "high" as "high" | "low",
    color: "avatar-navy",
    tags: [
      "Distributed systems",
      "Observability",
      "Backend systems",
      "Incident response",
      "Interviews",
    ],
    bio: "Engineering leader focused on helping students navigate their first role and develop sustainable technical habits.",
    generatedSummary:
      "Studies production readiness, observability pipelines, and incident postmortems in high-throughput backend services.",
    summarySource: "Drafted from ACM Queue articles & faculty symposium talks",
    studentPhrase: "turning classroom networking labs into production systems",
    mentorPhrase: "observability pipelines and production service readiness",
    concept: "Distributed systems operations",
    about: [
      "Over the past decade I’ve led platform reliability teams and hired dozens of new-grad engineers. Most students know more than they think—they just need help translating coursework into production system habits.",
      "In our sessions we can review your system designs, practice debugging scenarios, and prepare for backend and SRE interviews.",
    ],
    quote:
      "Reliable systems come from curiosity and blameless learning—the exact same habits that build great engineers.",
  },
  {
    name: "Dr. Elena Rostova",
    initials: "ER",
    role: "Associate Professor of Cybersecurity",
    company: "CSUN Cyber Resilience Lab",
    location: "Northridge, CA",
    availability: "Biweekly",
    experience: "11 years",
    mentored: "24 mentees",
    sessionLength: "60 minutes",
    match: 89,
    confidence: "high" as "high" | "low",
    color: "avatar-brown",
    tags: [
      "Cloud security",
      "Threat telemetry",
      "Network hardening",
      "Undergraduate research",
    ],
    bio: "Faculty researcher mentoring undergraduates in applied cloud defense, anomaly detection, and publishable capstone projects.",
    generatedSummary:
      "Publishes on automated intrusion telemetry, container isolation, and resilient municipal cloud networks.",
    summarySource:
      "Drafted from 4 ACM CCS & IEEE Security & Privacy papers (2022–2025)",
    studentPhrase: "investigate security incidents and harden cloud networks",
    mentorPhrase: "automated intrusion telemetry and resilient cloud networks",
    concept: "Cloud security & telemetry",
    about: [
      "I direct the Cyber Resilience Lab where undergraduate and master’s students test defensive cloud architectures against realistic fault and attack simulations.",
      "Whether you’re aiming for a security operations role or considering graduate research, I help students scope hands-on experiments they can finish in one semester.",
    ],
    quote:
      "Undergraduate research shouldn’t feel intimidating—it starts with one well-measured experiment.",
  },
  {
    name: "Prof. Kwame Mensah",
    initials: "KM",
    role: "Faculty Director, Civic Data Systems",
    company: "CSUN Public Interest Tech",
    location: "Los Angeles, CA",
    availability: "Weekly",
    experience: "9 years",
    mentored: "15 mentees",
    sessionLength: "45 minutes",
    match: 87,
    confidence: "high" as "high" | "low",
    color: "avatar-green",
    tags: [
      "Civic technology",
      "Data pipelines",
      "Public-sector cloud",
      "Applied research",
    ],
    bio: "Partnering with city agencies and students to build dependable open-source infrastructure for transit, housing, and emergency response.",
    generatedSummary:
      "Leads applied research on high-availability municipal data pipelines and equitable digital service delivery during peak load.",
    summarySource:
      "Drafted from NSF Civic Innovation grant reports & publications (2024)",
    studentPhrase: "making cloud systems more reliable for public services",
    mentorPhrase: "high-availability municipal data pipelines during peak load",
    concept: "Public-interest infrastructure",
    about: [
      "My lab works directly with local government partners so students can see how distributed systems decisions affect everyday residents.",
      "I mentor students who want their technical projects to have tangible civic impact and strong engineering rigor.",
    ],
    quote:
      "When public technology stays up during an emergency, reliability becomes a form of community care.",
  },
  {
    name: "Dr. Priya Nair",
    initials: "PN",
    role: "Principal Site Reliability Engineer",
    company: "Veridian Health Cloud",
    location: "Santa Monica, CA",
    availability: "Biweekly",
    experience: "7 years",
    mentored: "9 mentees",
    sessionLength: "45 minutes",
    match: 84,
    confidence: "high" as "high" | "low",
    color: "avatar-navy",
    tags: [
      "Site reliability (SRE)",
      "Kubernetes",
      "Disaster recovery",
      "Python",
    ],
    bio: "SRE architect keeping clinical systems online 24/7. I love helping CIT and CS students bridge Linux labs and cloud automation.",
    generatedSummary:
      "Designs automated chaos-testing harnesses and multi-zone failover playbooks for zero-downtime healthcare data platforms.",
    summarySource: "Drafted from USENIX SREcon proceedings (2023–2025)",
    studentPhrase: "build stronger distributed-systems fundamentals",
    mentorPhrase: "automated chaos-testing harnesses and multi-zone failover",
    concept: "Site reliability & chaos engineering",
    about: [
      "I started as a campus Linux lab assistant before moving into healthcare cloud reliability, so I know how to turn CIT coursework into an standout SRE portfolio.",
      "We’ll focus on practical automation, SLO design, and building a project you can demo live in interviews.",
    ],
    quote:
      "Don’t just tell interviewers you know cloud—show them how your service recovers when a node fails.",
  },
  {
    name: "Carlos Mendoza",
    initials: "CM",
    role: "Staff Platform Engineer",
    company: "AeroGrid Energy",
    location: "Burbank, CA",
    availability: "Monthly",
    experience: "6 years",
    mentored: "11 mentees",
    sessionLength: "60 minutes",
    match: 79,
    confidence: "high" as "high" | "low",
    color: "avatar-brown",
    tags: [
      "Kubernetes",
      "Edge telemetry",
      "Terraform",
      "First-gen technologist",
    ],
    bio: "CSUN alumnus and first-generation engineer building cloud-to-edge telemetry for renewable microgrids.",
    generatedSummary:
      "Focuses on declarative infrastructure-as-code and low-latency telemetry ingestion for distributed energy assets.",
    summarySource:
      "Drafted from CNCF KubeCon talk abstracts & engineering blog",
    studentPhrase:
      "learn how researchers turn ambiguous problems into testable projects",
    mentorPhrase:
      "declarative infrastructure-as-code and edge telemetry ingestion",
    concept: "Cloud-to-edge platform engineering",
    about: [
      "As a proud CSUN CIT graduate, I come back every semester to help students navigate internships, open-source contributions, and infrastructure engineering.",
      "If you want hands-on code reviews on Terraform, Docker, or Kubernetes labs, I’m happy to dive in.",
    ],
    quote:
      "Every complex distributed system is just a set of small, testable components wired together clearly.",
  },
  {
    name: "Sofia Patel",
    initials: "SP",
    role: "Product Security Lead",
    company: "VantaWorks",
    location: "Remote",
    availability: "Biweekly",
    experience: "5 years",
    mentored: "7 mentees",
    sessionLength: "30 minutes",
    match: 64,
    confidence: "low" as "high" | "low",
    color: "avatar-brown",
    tags: ["Cybersecurity", "Networking", "Certifications"],
    bio: "Security practitioner and lifelong learner. I mentor with practical projects and candid, encouraging feedback.",
    generatedSummary:
      "Investigates zero-trust network segmentation and automated threat telemetry across hybrid cloud environments.",
    summarySource: "Drafted from USENIX Security workshop abstracts",
    studentPhrase: "making cloud systems more reliable for public services",
    mentorPhrase: "zero-trust network segmentation in hybrid cloud",
    concept: "Adjacent domain: Cloud network resilience",
    about: [
      "My specialty is application and network security rather than core distributed systems, which makes me a broader, adjacent match if you want to add security hardening to your cloud projects.",
      "I help mentees prepare for CompTIA Security+, AWS Security Specialty, and practical threat-modeling exercises.",
    ],
    quote:
      "Reliability and security are two sides of the same coin—a system isn’t dependable unless it’s defended.",
  },
  {
    name: "Dr. David Park",
    initials: "DP",
    role: "Assistant Professor, Human-AI Systems",
    company: "CSUN HCI & Developer Tools Lab",
    location: "Northridge, CA",
    availability: "Biweekly",
    experience: "6 years",
    mentored: "14 mentees",
    sessionLength: "45 minutes",
    match: 58,
    confidence: "low" as "high" | "low",
    color: "avatar-green",
    tags: [
      "Human-centered AI",
      "Developer tools",
      "Observability UX",
      "Research methods",
    ],
    bio: "Studying how engineers debug complex cloud incidents using explainable AI assistants and visual telemetry.",
    generatedSummary:
      "Evaluates human-in-the-loop incident diagnosis interfaces and explainable AI alerts for software operations teams.",
    summarySource: "Drafted from 2 ACM CHI & CSCW publications (2024–2025)",
    studentPhrase: "making cloud systems more reliable for public services",
    mentorPhrase: "human-in-the-loop incident diagnosis interfaces",
    concept: "Adjacent domain: Explainable observability tools",
    about: [
      "While my lab focuses on Human-Computer Interaction rather than backend cloud internals, we study how SREs and cloud operators make high-stakes decisions during outages.",
      "This is an exploratory cross-disciplinary match if you’re curious about user research, developer experience, or AI-assisted debugging.",
    ],
    quote:
      "Even the smartest cloud infrastructure fails if operators can’t understand what the alerts are telling them.",
  },
]

const studentProfiles = [
  {
    name: "Jordan Lee",
    initials: "JL",
    color: "avatar-navy",
    title: "CIT student · Senior",
    majorLine: "Computer Information Technology · Senior",
    campus: "California State University, Northridge",
    requestedAt: "2 hours ago",
    recencyRank: 1,
    gradRank: 1,
    courseworkRank: 2,
    fitScore: 94,
    confidence: "high" as "high" | "low",
    goal: "Transition into cybersecurity and prepare for entry-level security roles.",
    longGoal:
      "I want to transition into cybersecurity and understand how security teams investigate incidents in real cloud environments. I’ve enjoyed my networking courses and built a small Linux home lab, but I need guidance choosing a focused capstone project and preparing for entry-level cloud security roles.",
    studentPhrase: "investigate security incidents and harden cloud networks",
    mentorPhrase: "automated threat telemetry and cloud fault isolation",
    concept: "Cloud security & resilience",
    rankReason:
      "Ranked #1 by semantic fit: Direct overlap between Jordan’s home-lab network security goals and your fault-isolation research, plus matching Tuesday/Thursday availability.",
    overlap: [
      "Cybersecurity",
      "Networking",
      "Linux",
      "Python",
      "Security fundamentals",
    ],
    themes: [
      "Cloud security",
      "Incident response",
      "Network hardening",
      "Home lab systems",
    ],
    availability: "Tuesday and Thursday evenings · Pacific Time",
  },
  {
    name: "Nina Torres",
    initials: "NT",
    color: "avatar-brown",
    title: "IT Support Specialist · Senior",
    majorLine: "Information Systems · Class of 2026",
    campus: "California State University, Northridge",
    requestedAt: "yesterday",
    recencyRank: 2,
    gradRank: 2,
    courseworkRank: 1,
    fitScore: 89,
    confidence: "high" as "high" | "low",
    goal: "Build a cloud portfolio and move toward a junior cloud engineering role.",
    longGoal:
      "I currently work part-time in campus IT support and want to move into cloud reliability engineering. I’m fascinated by how public services stay online during traffic spikes and want to build a multi-region AWS failover project that demonstrates real distributed-systems skills.",
    studentPhrase: "making cloud systems more reliable for public services",
    mentorPhrase:
      "fault-tolerant distributed infrastructure for civic platforms",
    concept: "Reliability engineering",
    rankReason:
      "Ranked #2 by semantic fit: Strong conceptual link on reliability engineering and completed CIT 384/L lab coursework.",
    overlap: ["Cloud architecture", "CIT 384/L", "AWS", "Linux administration"],
    themes: [
      "Reliability engineering",
      "Public-interest cloud",
      "Multi-region failover",
    ],
    availability: "Monday and Wednesday evenings · Pacific Time",
  },
  {
    name: "Elena Vasquez",
    initials: "EV",
    color: "avatar-green",
    title: "Computer Science · Junior",
    majorLine: "Computer Science · Class of 2027",
    campus: "California State University, Northridge",
    requestedAt: "1 day ago",
    recencyRank: 3,
    gradRank: 4,
    courseworkRank: 3,
    fitScore: 86,
    confidence: "high" as "high" | "low",
    goal: "Design observability pipelines and distributed backend services in Go and Python.",
    longGoal:
      "After building REST APIs in my software engineering class, I want to understand what happens when distributed services fail under load. I’m looking for a mentor who can guide me through OpenTelemetry tracing, container orchestration, and writing my first undergraduate research poster.",
    studentPhrase:
      "understand what happens when distributed services fail under load",
    mentorPhrase: "observability pipelines and production service readiness",
    concept: "Distributed systems observability",
    rankReason:
      "Ranked #3 by semantic fit: High similarity between Elena’s OpenTelemetry tracing goals and your distributed service instrumentation work.",
    overlap: ["Distributed systems", "Docker", "Python", "COMP 322/L"],
    themes: [
      "Observability & tracing",
      "Container orchestration",
      "Failure analysis",
    ],
    availability: "Wednesday afternoons & Friday mornings · Pacific Time",
  },
  {
    name: "Devon Brooks",
    initials: "DB",
    color: "avatar-navy",
    title: "CIT student · Senior",
    majorLine: "Computer Information Technology · Class of 2026",
    campus: "California State University, Northridge",
    requestedAt: "2 days ago",
    recencyRank: 4,
    gradRank: 3,
    courseworkRank: 4,
    fitScore: 82,
    confidence: "high" as "high" | "low",
    goal: "Automate municipal transit data pipelines and learn Terraform infrastructure-as-code.",
    longGoal:
      "I want to combine my database coursework with cloud automation to build resilient civic data feeds for LA transit riders. I’m hoping to work with a mentor who can review my Terraform modules and show me how production teams test data pipeline reliability.",
    studentPhrase:
      "build resilient civic data feeds and review Terraform modules",
    mentorPhrase: "high-availability municipal data pipelines during peak load",
    concept: "Civic data infrastructure",
    rankReason:
      "Ranked #4 by semantic fit: Strong alignment on civic infrastructure automation and Terraform coursework.",
    overlap: [
      "Terraform",
      "SQL & data pipelines",
      "Cloud automation",
      "CIT 360",
    ],
    themes: [
      "Infrastructure-as-code",
      "Civic data pipelines",
      "Automated testing",
    ],
    availability: "Tuesday and Thursday evenings · Pacific Time",
  },
  {
    name: "Samir Patel",
    initials: "SP",
    color: "avatar-brown",
    title: "Computer Science · Junior",
    majorLine: "Computer Science · Class of 2027",
    campus: "California State University, Northridge",
    requestedAt: "3 days ago",
    recencyRank: 5,
    gradRank: 5,
    courseworkRank: 5,
    fitScore: 62,
    confidence: "low" as "high" | "low",
    goal: "Explore frontend UI engineering and product design systems.",
    longGoal:
      "I’m focused on accessible React component libraries and developer dashboard usability. Even though my primary interest is frontend architecture, I want to learn how frontend engineers collaborate with cloud platform teams on telemetry dashboards.",
    studentPhrase: "building accessible frontend design systems in React",
    mentorPhrase: "distributed cloud infrastructure and service reliability",
    concept: "Adjacent domain: Web platform engineering",
    rankReason:
      "Ranked #5 (Broader match · Low confidence): Limited research overlap, surfaced because you both selected biweekly structured project check-ins.",
    overlap: [
      "Web systems",
      "TypeScript",
      "UI accessibility",
      "Career planning",
    ],
    themes: [
      "Frontend systems",
      "Telemetry dashboards",
      "Adjacent web engineering",
    ],
    availability: "Thursday evenings · Pacific Time",
  },
]

const messages = [
  {
    from: "mentor",
    text: "Hi Alex! I’m glad we matched. I read through your goals and would love to help.",
    time: "10:24 AM",
  },
  {
    from: "me",
    text: "Hi Maya! Thank you. I’m especially hoping to learn how to move from support into cloud engineering.",
    time: "10:27 AM",
  },
  {
    from: "mentor",
    text: "That’s a great direction. Let’s start by mapping your current skills and choosing one small portfolio project.",
    time: "10:29 AM",
  },
]

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    back: (
      <>
        <path d="m15 18-6-6 6-6" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
    discover: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
      </>
    ),
    edit: (
      <>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
      </>
    ),
    filter: <path d="M4 5h16M7 12h10M10 19h4" />,
    graduation: (
      <>
        <path d="m2 9 10-5 10 5-10 5Z" />
        <path d="M6 11.5V16c3 3 9 3 12 0v-4.5" />
      </>
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),
    location: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    matches: (
      <>
        <path d="M8.5 14.5 12 18l7-7a4 4 0 0 0-5.7-5.6L12 6.7l-1.3-1.3A4 4 0 0 0 5 11l1 1" />
        <circle cx="6" cy="17" r="3" />
      </>
    ),
    message: (
      <>
        <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />
      </>
    ),
    profile: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    requests: (
      <>
        <path d="M8 3h8l1 3h3v15H4V6h3Z" />
        <path d="m8 13 2.5 2.5L16 10" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    send: (
      <>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </>
    ),
    spark: (
      <>
        <path d="m12 3 1.3 3.7L17 8l-3.7 1.3L12 13l-1.3-3.7L7 8l3.7-1.3Z" />
        <path d="m19 14 .8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8Z" />
      </>
    ),
    target: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
      </>
    ),
  }
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function Button({
  children,
  variant = "primary",
  icon,
  onClick,
  type = "button",
  className = "",
  disabled = false,
}: {
  children: ReactNode
  variant?: "primary" | "secondary" | "ghost" | "pass" | "accept" | "danger"
  icon?: IconName
  onClick?: () => void
  type?: "button" | "submit"
  className?: string
  disabled?: boolean
}) {
  return (
    <button
      className={`button button-${variant} ${className}`}
      onClick={onClick}
      type={type}
      disabled={disabled}
    >
      {children}
      {icon && <Icon name={icon} size={18} />}
    </button>
  )
}

function InlineSelect({
  label,
  options,
  defaultValue,
  value,
  onChange,
}: {
  label: string
  options: string[]
  defaultValue: string
  value?: string
  onChange?: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [internalValue, setInternalValue] = useState(defaultValue)
  const selectedValue = value ?? internalValue
  return (
    <div className={`field inline-select ${open ? "open" : ""}`}>
      <span>{label}</span>
      <button
        type="button"
        className="inline-select-trigger"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {selectedValue}
        <Icon name="chevron" size={17} />
      </button>
      {open && (
        <div
          className="inline-select-options"
          role="listbox"
          aria-label={label}
        >
          {options.map((option) => (
            <button
              type="button"
              role="option"
              aria-selected={selectedValue === option}
              className={selectedValue === option ? "selected" : ""}
              onClick={() => {
                setInternalValue(option)
                onChange?.(option)
                setOpen(false)
              }}
              key={option}
            >
              <span>{option}</span>
              {selectedValue === option && <Icon name="check" size={17} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Avatar({
  initials,
  color = "avatar-green",
  large = false,
}: {
  initials: string
  color?: string
  large?: boolean
}) {
  return (
    <div
      className={`avatar ${color} ${large ? "avatar-large" : ""}`}
      aria-hidden="true"
    >
      <span>{initials}</span>
    </div>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? "brand-compact" : ""}`}>
      <div className="brand-mark">
        <span />
        <span />
      </div>
      <div>
        <strong>mentor&me</strong>
        {!compact && <small>Learn. Connect. Grow.</small>}
      </div>
    </div>
  )
}

function AIStateBar({
  label = "AI surface state",
  mode,
  onChange,
  extraActions,
}: {
  label?: string
  mode: AIStateMode
  onChange: (mode: AIStateMode) => void
  extraActions?: ReactNode
}) {
  return (
    <div className="ai-state-bar" role="region" aria-label={label}>
      <span className="ai-state-label">
        <Icon name="spark" size={16} />
        {label}
      </span>
      <div
        className="ai-state-pills"
        role="group"
        aria-label={`${label} options`}
      >
        {([
          ["default", "Default (High confidence)"],
          ["loading", "Loading / Refreshing"],
          ["low-confidence", "Low confidence / Broader"],
        ] as const).map(([id, text]) => (
          <button
            key={id}
            type="button"
            className={mode === id ? "ai-pill active" : "ai-pill"}
            aria-pressed={mode === id}
            onClick={() => onChange(id)}
          >
            {text}
          </button>
        ))}
        {extraActions}
      </div>
    </div>
  )
}

function MatchScoreBadge({
  score,
  confidence = "high",
  mode = "default",
  onOpenHowMatchingWorks,
  onExplain,
}: {
  score: number
  confidence?: "high" | "low"
  mode?: AIStateMode
  onOpenHowMatchingWorks: () => void
  onExplain?: () => void
}) {
  const [open, setOpen] = useState(false)
  const effectiveLow = mode === "low-confidence" || confidence === "low"
  const displayedScore = mode === "low-confidence" ? Math.min(score, 64) : score

  if (mode === "loading") {
    return (
      <div className="match-score-wrap">
        <span
          className="match-badge loading-badge"
          aria-label="Computing match score"
        >
          <Icon name="clock" size={15} /> Computing score…
        </span>
      </div>
    )
  }

  return (
    <div className="match-score-wrap">
      <button
        type="button"
        className={`match-badge interactive-badge ${
          effectiveLow ? "low-confidence-badge" : ""
        }`}
        aria-expanded={onExplain ? undefined : open}
        onClick={(event) => {
          event.stopPropagation()
          if (onExplain) onExplain()
          else setOpen((current) => !current)
        }}
      >
        <Icon name={effectiveLow ? "filter" : "spark"} size={15} />
        <span>
          {displayedScore}% {effectiveLow ? "broader match" : "match"}
        </span>
        <span className="badge-legend-trigger">Why?</span>
      </button>
      {open && (
        <div
          className="score-legend-popover"
          role="dialog"
          aria-label="Match score explanation"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="score-legend-head">
            <strong>
              {displayedScore}%{" "}
              {effectiveLow
                ? " Exploratory / Broader Match"
                : " High-Confidence Match"}
            </strong>
            <button
              type="button"
              className="legend-close"
              onClick={() => setOpen(false)}
              aria-label="Close score legend"
            >
              <Icon name="close" size={16} />
            </button>
          </div>
          <p>
            {effectiveLow
              ? "Direct research overlap is limited, so this recommendation expands into adjacent topics and shared mentoring cadence."
              : "Computed from semantic meaning between your written goals and the mentor’s research—not keyword counting."}
          </p>
          <div className="score-legend-bars">
            <div>
              <span>Semantic goal & research overlap (65%)</span>
              <strong>{effectiveLow ? "34 / 65" : "62 / 65"}</strong>
            </div>
            <div>
              <span>Coursework & method readiness (20%)</span>
              <strong>{effectiveLow ? "16 / 20" : "19 / 20"}</strong>
            </div>
            <div>
              <span>Availability & cadence fit (15%)</span>
              <strong>{effectiveLow ? "14 / 15" : "15 / 15"}</strong>
            </div>
          </div>
          <div className="score-legend-tiers">
            <span>
              <strong>85–100%</strong> Direct research & method alignment
            </span>
            <span>
              <strong>70–84%</strong> Strong thematic overlap
            </span>
            <span>
              <strong>Below 70%</strong> Broader / exploratory match
            </span>
          </div>
          <button
            type="button"
            className="legend-link-btn"
            onClick={() => {
              setOpen(false)
              onOpenHowMatchingWorks()
            }}
          >
            How matching & privacy work <Icon name="arrow" size={16} />
          </button>
        </div>
      )}
    </div>
  )
}

function RelevanceFeedbackControl({
  mode = "default",
}: {
  mode?: AIStateMode
}) {
  const [choice, setChoice] = useState<"good" | "not-relevant" | null>(null)
  const [reason, setReason] = useState<string | null>(null)
  const [acknowledged, setAcknowledged] = useState(false)

  if (mode === "loading") {
    return (
      <div className="relevance-control loading-surface">
        <span className="skeleton-line short" />
      </div>
    )
  }

  return (
    <div
      className={`relevance-control ${
        mode === "low-confidence" ? "low-confidence" : ""
      }`}
      onClick={(event) => event.stopPropagation()}
    >
      {!acknowledged ? (
        <div className="relevance-row">
          <span className="relevance-prompt">
            {mode === "low-confidence"
              ? "Is this broader match worth exploring?"
              : "Does this semantic connection feel accurate?"}
          </span>
          <div className="relevance-buttons">
            <button
              type="button"
              className={
                choice === "good" ? "rel-btn good pressed" : "rel-btn good"
              }
              aria-pressed={choice === "good"}
              onClick={() => {
                setChoice("good")
                setAcknowledged(true)
              }}
            >
              <Icon name="check" size={15} />
              <span>Good match</span>
            </button>
            <button
              type="button"
              className={
                choice === "not-relevant"
                  ? "rel-btn pass pressed"
                  : "rel-btn pass"
              }
              aria-pressed={choice === "not-relevant"}
              onClick={() => setChoice("not-relevant")}
            >
              <Icon name="close" size={15} />
              <span>Not relevant</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="relevance-ack" role="status">
          <Icon name="check" size={16} />
          <span>
            {choice === "good"
              ? "Feedback saved — we’ll weight this research theme higher."
              : `Feedback saved (${reason || "Not relevant"}) — ranking model updated.`}
          </span>
          <button
            type="button"
            className="rel-undo"
            onClick={() => {
              setChoice(null)
              setReason(null)
              setAcknowledged(false)
            }}
          >
            Change
          </button>
        </div>
      )}
      {choice === "not-relevant" && !acknowledged && (
        <div className="relevance-reasons">
          <span>What missed? (Pressed state — select to confirm):</span>
          <div className="reason-chips">
            {[
              "Different research subfield",
              "Too advanced / PhD level",
              "Wrong methods or tools",
            ].map((item) => (
              <button
                key={item}
                type="button"
                className="reason-chip"
                onClick={() => {
                  setReason(item)
                  setAcknowledged(true)
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function SemanticMatchExplanation({
  studentPhrase,
  mentorPhrase,
  concept,
  confidence = "high",
  mode = "default",
  showFeedback = true,
}: {
  studentPhrase: string
  mentorPhrase: string
  concept: string
  confidence?: "high" | "low"
  mode?: AIStateMode
  showFeedback?: boolean
}) {
  const isLow = mode === "low-confidence" || confidence === "low"

  if (mode === "loading") {
    return (
      <div
        className="semantic-bridge loading-bridge"
        aria-label="Computing semantic match explanation"
      >
        <div className="semantic-header">
          <Icon name="spark" size={15} />
          <span>
            Mapping semantic connection between goals and publications…
          </span>
        </div>
        <div className="semantic-grid">
          <div className="semantic-quote-box skeleton-box" />
          <div className="semantic-connector-pill skeleton-box" />
          <div className="semantic-quote-box skeleton-box" />
        </div>
      </div>
    )
  }

  return (
    <div className={`semantic-bridge ${isLow ? "low-confidence-bridge" : ""}`}>
      <div className="semantic-header">
        <span className="semantic-title">
          <Icon name={isLow ? "filter" : "spark"} size={15} />
          {isLow
            ? "Broader exploratory connection (Low semantic confidence)"
            : "Semantic match explanation"}
        </span>
        <span className={isLow ? "confidence-pill low" : "confidence-pill"}>
          {isLow
            ? "Adjacent topic · 64% similarity"
            : "High confidence · Semantic link"}
        </span>
      </div>
      {isLow && (
        <p className="low-confidence-banner">
          We found fewer direct research phrase matches, so this recommendation
          bridges adjacent domains rather than exact specialization.
        </p>
      )}
      <div className="semantic-grid">
        <div className="semantic-side">
          <span className="semantic-role-label">From your goals</span>
          <p>“{studentPhrase}”</p>
        </div>
        <div className="semantic-link-center">
          <span className="semantic-line" aria-hidden="true" />
          <span className="semantic-concept-badge">
            <Icon name="target" size={14} />
            <span>
              Linked by <strong>{concept}</strong>
            </span>
          </span>
          <span className="semantic-line" aria-hidden="true" />
        </div>
        <div className="semantic-side">
          <span className="semantic-role-label">Mentor’s research focus</span>
          <p>“{mentorPhrase}”</p>
        </div>
      </div>
      {showFeedback && <RelevanceFeedbackControl mode={mode} />}
    </div>
  )
}

function GeneratedSummaryBox({
  initialSummary,
  sourceLabel,
  editable = true,
  defaultStatus = "generated",
  mode = "default",
}: {
  initialSummary: string
  sourceLabel: string
  editable?: boolean
  defaultStatus?: SummaryState
  mode?: AIStateMode
}) {
  const [status, setStatus] = useState<SummaryState>(defaultStatus)
  const [text, setText] = useState(initialSummary)
  const [isEditing, setIsEditing] = useState(false)
  const [drafting, setDrafting] = useState(false)

  if (mode === "loading" || drafting) {
    return (
      <div className="generated-summary-card loading-bridge">
        <div className="generated-summary-head">
          <span className="gen-badge loading">
            <Icon name="clock" size={14} /> Drafting research summary from
            publications…
          </span>
        </div>
        <div className="skeleton-box" style={{ height: 72 }} />
      </div>
    )
  }

  const isLow = mode === "low-confidence"

  return (
    <div
      className={`generated-summary-card status-${status} ${
        isLow ? "low-confidence-summary" : ""
      }`}
    >
      <div className="generated-summary-head">
        <span className={`gen-badge state-${status}`}>
          <Icon name={status === "approved" ? "check" : "spark"} size={14} />
          {status === "generated" &&
            "AI-drafted from publications · Not written by mentor"}
          {status === "edited" && "Mentor-edited from publication draft"}
          {status === "approved" &&
            "Mentor-approved research summary (Drafted from publications)"}
        </span>
        <span className="gen-source">{sourceLabel}</span>
      </div>
      {isLow && (
        <p className="low-confidence-banner">
          Low-confidence draft: Only 1 publication abstract was found on file.
          Please review or rewrite before publishing to students.
        </p>
      )}
      {isEditing ? (
        <div className="gen-editor-wrap">
          <textarea
            rows={4}
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-label="Edit generated research summary"
          />
          <div className="gen-actions">
            <Button
              variant="accept"
              icon="check"
              onClick={() => {
                setIsEditing(false)
                setStatus("edited")
              }}
            >
              Save edited summary
            </Button>
            <Button variant="ghost" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <p className="gen-summary-text">{text}</p>
      )}
      {editable && !isEditing && (
        <div className="gen-controls-bar">
          <div className="gen-state-pills" aria-label="Preview summary state">
            {(["generated", "edited", "approved"] as const).map((st) => (
              <button
                key={st}
                type="button"
                className={
                  status === st ? "mini-state-btn active" : "mini-state-btn"
                }
                onClick={() => setStatus(st)}
              >
                State: {st}
              </button>
            ))}
          </div>
          <div className="gen-actions">
            {status !== "approved" && (
              <Button
                variant="accept"
                icon="check"
                onClick={() => setStatus("approved")}
              >
                Accept draft
              </Button>
            )}
            <Button
              variant="secondary"
              icon="edit"
              onClick={() => setIsEditing(true)}
            >
              Edit text
            </Button>
            <Button
              variant="secondary"
              icon="spark"
              onClick={() => {
                setDrafting(true)
                window.setTimeout(() => {
                  setText(
                    "Focuses on resilient cloud architecture, automated fault recovery, and mentoring undergraduates in applied distributed systems.",
                  )
                  setStatus("generated")
                  setDrafting(false)
                }, 520)
              }}
            >
              Rewrite draft
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function AppShell({
  screen,
  navigate,
  children,
  role = "student",
}: {
  screen: Screen
  navigate: (screen: Screen) => void
  children: ReactNode
  role?: "student" | "mentor"
}) {
  const nav =
    role === "student"
      ? [
          {
            id: "discover" as Screen,
            label: "Discover",
            icon: "discover" as IconName,
          },
          {
            id: "interests" as Screen,
            label: "Interests",
            icon: "heart" as IconName,
          },
          {
            id: "matches" as Screen,
            label: "Matches",
            icon: "matches" as IconName,
          },
          {
            id: "student-profile" as Screen,
            label: "Profile",
            icon: "profile" as IconName,
          },
        ]
      : [
          {
            id: "requests" as Screen,
            label: "Review",
            icon: "requests" as IconName,
          },
          {
            id: "matches" as Screen,
            label: "Matches",
            icon: "matches" as IconName,
          },
          {
            id: "requirements" as Screen,
            label: "Profile",
            icon: "profile" as IconName,
          },
        ]
  const active =
    screen === "mentor"
      ? "discover"
      : screen === "student-detail"
        ? "requests"
        : screen === "conversation"
          ? "matches"
          : screen
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button
            className="brand-button"
            onClick={() =>
              navigate(role === "student" ? "discover" : "requests")
            }
            aria-label={role === "student" ? "Go to Discover" : "Go to Review"}
          >
            <Brand compact />
          </button>
          <nav className="desktop-nav" aria-label="Main navigation">
            {nav.map((item) => (
              <button
                key={item.id}
                className={active === item.id ? "nav-item active" : "nav-item"}
                aria-current={active === item.id ? "page" : undefined}
                onClick={() => navigate(item.id)}
              >
                <Icon name={item.icon} size={18} />
                {item.label}
                {role === "mentor" && item.id === "requests" && (
                  <span className="nav-count">2</span>
                )}
              </button>
            ))}
          </nav>
          <button
            className="account"
            onClick={() =>
              navigate(role === "student" ? "student-profile" : "requirements")
            }
            aria-label="Open profile"
          >
            <Avatar
              initials={role === "student" ? "AR" : "MC"}
              color="avatar-navy"
            />
            <span>
              {role === "student" ? "Alex Rivera" : "Dr. Maya Chen"}
              <small>{role === "student" ? "Student" : "Mentor"}</small>
            </span>
            <Icon name="chevron" size={16} />
          </button>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="app-footer">
        <span>About Mentor &amp; Me</span>
        <button
          type="button"
          aria-current={screen === "how-matching-works" ? "page" : undefined}
          onClick={() => navigate("how-matching-works")}
        >
          <Icon name="spark" size={16} />
          How matching works
        </button>
      </footer>
      <nav className="mobile-nav" aria-label="Main navigation">
        {nav.map((item) => (
          <button
            key={item.id}
            className={
              active === item.id ? "mobile-nav-item active" : "mobile-nav-item"
            }
            aria-current={active === item.id ? "page" : undefined}
            onClick={() => navigate(item.id)}
          >
            <Icon name={item.icon} size={21} />
            <span>{item.label}</span>
            {role === "mentor" && item.id === "requests" && <i>2</i>}
          </button>
        ))}
      </nav>
    </div>
  )
}

function Signup({
  navigate,
  onEmailSubmitted,
}: {
  navigate: (screen: Screen) => void
  onEmailSubmitted: (email: string) => void
}) {
  const [email, setEmail] = useState("")
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onEmailSubmitted(email)
  }
  return (
    <div className="auth-page">
      <section className="auth-story">
        <Brand />
        <div className="auth-copy">
          <span className="eyebrow light">Your next chapter starts here</span>
          <h1>
            Grow further,
            <br />
            together.
          </h1>
          <p>
            Meaningful mentorship for students and professionals ready to share
            what they know.
          </p>
        </div>
        <div className="community-proof">
          <div className="avatar-stack">
            <Avatar initials="MC" />
            <Avatar initials="MJ" color="avatar-brown" />
            <Avatar initials="SP" color="avatar-navy" />
          </div>
          <span>
            <strong>Explore sample mentor connections</strong>
            <small>Illustrative profiles for this prototype</small>
          </span>
        </div>
      </section>
      <section className="auth-form-wrap">
        <form className="auth-form" onSubmit={submit}>
          <span className="eyebrow">Join Mentor & Me</span>
          <h2>Create your account</h2>
          <p>Use your university email to join your campus community.</p>
          <div className="domain-note">
            <span>
              <Icon name="graduation" size={20} />
            </span>
            <div>
              <strong>University domain verification</strong>
              <small>
                We’ll confirm your institution before creating your profile.
              </small>
            </div>
          </div>
          <label className="field">
            <span>University email</span>
            <input
              type="email"
              placeholder="you@university.edu"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <small className="field-hint">
              Eligible domains include .edu and approved university addresses.
            </small>
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              placeholder="At least 8 characters"
              required
              minLength={8}
            />
          </label>
          <Button type="submit" icon="arrow" className="full">
            Verify university email
          </Button>
          <p className="form-foot">
            Already have an account?{" "}
            <button type="button" onClick={() => navigate("signin")}>
              Sign in
            </button>
          </p>
        </form>
      </section>
    </div>
  )
}

function SignIn({
  navigate,
  onSignIn,
}: {
  navigate: (screen: Screen) => void
  onSignIn: () => void
}) {
  return (
    <div className="shared-auth-screen">
      <div className="shared-auth-card">
        <Brand compact />
        <span className="eyebrow">Welcome back</span>
        <h1>Sign in to Mentor & Me</h1>
        <p>Continue your university mentorship journey.</p>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            onSignIn()
          }}
        >
          <label className="field">
            <span>University email</span>
            <input type="email" placeholder="you@university.edu" required />
          </label>
          <label className="field">
            <span>Password</span>
            <input type="password" placeholder="Your password" required />
          </label>
          <Button type="submit" icon="arrow" className="full">
            Sign in
          </Button>
        </form>
        <p className="form-foot">
          New to Mentor & Me?{" "}
          <button onClick={() => navigate("signup")}>Create an account</button>
        </p>
      </div>
    </div>
  )
}

function VerificationPending({
  email,
  navigate,
}: {
  email: string
  navigate: (screen: Screen) => void
}) {
  const [resent, setResent] = useState(false)
  return (
    <div className="shared-auth-screen">
      <div className="shared-auth-card centered">
        <span className="pending-illustration">
          <Icon name="message" size={29} />
          <i />
        </span>
        <span className="eyebrow">Verification pending</span>
        <h1>Check your university inbox</h1>
        <p>
          This demo would send a confirmation link to <strong>{email}</strong>. No email
          has been sent. Continue below to preview role selection.
        </p>
        <div className="verification-steps">
          <span className="complete">
            <i>
              <Icon name="check" size={13} />
            </i>
            Account created
          </span>
          <span>
            <i>2</i>
            Confirm university email
          </span>
          <span>
            <i>3</i>
            Choose your role
          </span>
        </div>
        <Button className="full" onClick={() => navigate("role")}>
          Continue demo to role selection
        </Button>
        <Button
          variant="ghost"
          onClick={() => setResent(true)}
          className="full"
        >
          {resent ? "Demo resend previewed" : "Preview resend verification email"}
        </Button>
        <small className="help-copy">
          Didn’t receive it? Check spam or contact campus support.
        </small>
      </div>
    </div>
  )
}

function RoleSelect({
  onJoin,
}: {
  onJoin: (role: "student" | "mentor") => void
}) {
  const [selectedRole, setSelectedRole] = useState<"student" | "mentor">(
    "student",
  )
  return (
    <div className="shared-auth-screen">
      <div className="shared-auth-card">
        <Brand compact />
        <span className="eyebrow">One last step</span>
        <h1>How will you use Mentor & Me?</h1>
        <p>You’ll choose this once. It shapes your home and matching tools.</p>
        <div className="role-picker">
          <button
            className={
              selectedRole === "student" ? "role-card selected" : "role-card"
            }
            onClick={() => setSelectedRole("student")}
          >
            <span className="role-icon">
              <Icon name="graduation" />
            </span>
            <span>
              <strong>I’m a student</strong>
              <small>Discover mentors and explore research opportunities</small>
            </span>
            <i>
              {selectedRole === "student" && <Icon name="check" size={14} />}
            </i>
          </button>
          <button
            className={
              selectedRole === "mentor" ? "role-card selected" : "role-card"
            }
            onClick={() => setSelectedRole("mentor")}
          >
            <span className="role-icon brown">
              <Icon name="spark" />
            </span>
            <span>
              <strong>I’m a mentor</strong>
              <small>Review students and share research guidance</small>
            </span>
            <i>
              {selectedRole === "mentor" && <Icon name="check" size={14} />}
            </i>
          </button>
        </div>
        <Button
          icon="arrow"
          className="full"
          onClick={() => onJoin(selectedRole)}
        >
          Continue as {selectedRole === "student" ? "student" : "mentor"}
        </Button>
      </div>
    </div>
  )
}

function ProfileBuilder({ navigate }: { navigate: (screen: Screen) => void }) {
  const [step, setStep] = useState(1)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const changeStep = (next: number) => {
    setStep(next)
    window.scrollTo(0, 0)
    headingRef.current?.focus({ preventScroll: true })
  }
  const [goalsText, setGoalsText] = useState(
    "I’m interested in how cloud systems can make public services more reliable. In my networking courses, I’ve enjoyed fault-tolerant architecture labs and want to learn how researchers test distributed systems under failure.",
  )
  const [themeMode, setThemeMode] = useState<AIStateMode>("default")
  const [selected, setSelected] = useState([
    "Cloud engineering",
    "Career growth",
  ])
  const skills = [
    "Cloud engineering",
    "Cybersecurity",
    "Software development",
    "Career growth",
    "Leadership",
    "Interview prep",
  ]
  const toggle = (skill: string) =>
    setSelected((current) =>
      current.includes(skill)
        ? current.filter((item) => item !== skill)
        : [...current, skill],
    )
  return (
    <div className="builder-page student-onboarding">
      <header className="builder-header">
        <Brand compact />
        <span>Step {step} of 4</span>
      </header>
      <div className="builder-progress">
        <i style={{ width: `${step * 25}%` }} />
      </div>
      <main className={`builder-main${step === 2 ? " goals-step" : ""}`}>
        <aside className="step-list">
          {[
            "Basic info",
            "Interests & goals",
            "Skills & coursework",
            "Availability",
          ].map((label, index) => (
            <div
              key={label}
              className={
                step === index + 1
                  ? "step active"
                  : step > index + 1
                    ? "step complete"
                    : "step"
              }
            >
              <span>
                {step > index + 1 ? <Icon name="check" size={15} /> : index + 1}
              </span>
              <div>
                <strong>{label}</strong>
                <small>
                  {
                    [
                      "Your campus identity",
                      "What you hope to explore",
                      "What you already know",
                      "When you can meet",
                    ][index]
                  }
                </small>
              </div>
            </div>
          ))}
        </aside>
        <section className="builder-card">
          <span className="eyebrow">Let’s personalize your experience</span>
          <h1 ref={headingRef} tabIndex={-1}>
            {step === 1
              ? "Tell us the basics"
              : step === 2
                ? "What do you want to explore?"
                : step === 3
                  ? "What experience do you bring?"
                  : "When are you available?"}
          </h1>
          <p>
            {step === 1
              ? "Start with the information mentors need to understand your academic context."
              : step === 2
                ? "Write naturally and be specific. This response is the strongest signal in your mentor recommendations."
                : "This helps us recommend mentors who understand where you are and where you want to go."}
          </p>
          {step === 1 && (
            <div className="form-stack">
              <div className="field-pair">
                <label className="field">
                  <span>Preferred name</span>
                  <input defaultValue="Alex Rivera" />
                </label>
                <label className="field">
                  <span>Major</span>
                  <input defaultValue="Computer Information Technology" />
                </label>
              </div>
              <div className="field-pair">
                <label className="field">
                  <span>University</span>
                  <input defaultValue="California State University, Northridge" />
                </label>
                <InlineSelect
                  label="Expected graduation"
                  options={["Fall 2025", "Spring 2026", "Fall 2026"]}
                  defaultValue="Spring 2026"
                />
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="form-stack goals-writing">
              <details className="theme-preview">
                <summary>Preview theme detection states</summary>
                <AIStateBar
                label="Live theme detection state"
                mode={themeMode}
                onChange={setThemeMode}
                extraActions={
                  <>
                    <button
                      type="button"
                      className={
                        goalsText.length === 0 ? "ai-pill active" : "ai-pill"
                      }
                      onClick={() => {
                        setThemeMode("default")
                        setGoalsText("")
                      }}
                    >
                      Empty state
                    </button>
                    <button
                      type="button"
                      className={
                        goalsText.length > 0 && goalsText.length < 90
                          ? "ai-pill active"
                          : "ai-pill"
                      }
                      onClick={() => {
                        setThemeMode("low-confidence")
                        setGoalsText(
                          "I want to learn more about cloud computing.",
                        )
                      }}
                    >
                      Weak state
                    </button>
                    <button
                      type="button"
                      className={
                        goalsText.length >= 90 ? "ai-pill active" : "ai-pill"
                      }
                      onClick={() => {
                        setThemeMode("default")
                        setGoalsText(
                          "I’m interested in how cloud systems can make public services more reliable. In my networking courses, I’ve enjoyed fault-tolerant architecture labs and want to learn how researchers test distributed systems under failure.",
                        )
                      }}
                    >
                      Strong state
                    </button>
                  </>
                }
              />
              </details>
              <div className="writing-prompt">
                <Icon name="spark" />
                <p>
                  Consider the problems you care about, research you want to
                  understand, and what a great mentor could help you achieve.
                </p>
              </div>
              <label className="field">
                <span>Your interests and goals</span>
                <textarea
                  value={goalsText}
                  onChange={(event) => setGoalsText(event.target.value)}
                  placeholder="I’m interested in how cloud systems can make public services more reliable. In my networking courses, I’ve enjoyed..."
                  rows={4}
                />
                <small className="writing-count">
                  Aim for 3–5 thoughtful sentences · This powers your matches
                </small>
              </label>
              {(() => {
                const trimmed = goalsText.trim()
                const isLoading = themeMode === "loading"
                const isEmpty = trimmed.length === 0
                const isWeak =
                  !isEmpty &&
                  (trimmed.length < 90 || themeMode === "low-confidence")
                const detectedThemes = isEmpty
                  ? []
                  : isWeak
                    ? ["Broad topic: Cloud computing"]
                    : [
                        "Reliability engineering",
                        "Public-interest infrastructure",
                        "Fault-tolerant distributed systems",
                        "Applied systems testing",
                      ]
                return (
                  <div
                    className={`theme-detection-panel ${
                      isEmpty ? "empty" : isWeak ? "weak" : "strong"
                    }`}
                    aria-live="polite"
                  >
                    <div className="theme-strength-head">
                      <span className="theme-picker-title">
                        <Icon name="spark" size={15} />
                        {isLoading
                          ? "Analyzing semantic themes in your writing…"
                          : "Themes we are picking up"}
                      </span>
                      <span
                        className={`strength-badge ${
                          isEmpty ? "empty" : isWeak ? "weak" : "strong"
                        }`}
                      >
                        {isLoading
                          ? "Detecting…"
                          : isEmpty
                            ? "Response strength: Empty"
                            : isWeak
                              ? "Response strength: Weak (Low confidence)"
                              : "Response strength: Strong"}
                      </span>
                    </div>
                    <div
                      className="strength-meter"
                      role="progressbar"
                      aria-valuenow={isEmpty ? 0 : isWeak ? 35 : 95}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <i
                        style={{
                          width: isLoading
                            ? "55%"
                            : isEmpty
                              ? "0%"
                              : isWeak
                                ? "35%"
                                : "95%",
                        }}
                      />
                    </div>
                    {isLoading ? (
                      <div className="theme-chips-skeleton">
                        <span className="skeleton-box" />
                        <span className="skeleton-box" />
                        <span className="skeleton-box" />
                      </div>
                    ) : isEmpty ? (
                      <p className="theme-helper">
                        Start writing above. As you describe specific problems
                        or coursework, semantic themes will appear here in real
                        time.
                      </p>
                    ) : isWeak ? (
                      <>
                        <div className="detected-theme-chips">
                          {detectedThemes.map((theme) => (
                            <span className="theme-chip weak-chip" key={theme}>
                              {theme}
                            </span>
                          ))}
                        </div>
                        <p className="theme-helper warn-text">
                          Low confidence: One-line answers only match broad
                          keywords. Mention a concrete problem, project, or
                          question to unlock high-confidence semantic matches.
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="detected-theme-chips">
                          {detectedThemes.map((theme) => (
                            <span className="theme-chip" key={theme}>
                              <Icon name="check" size={14} />
                              {theme}
                            </span>
                          ))}
                        </div>
                        <p className="theme-helper">
                          Strong signal: We can now match your phrasing against
                          mentor publications and project openings.
                        </p>
                      </>
                    )}
                  </div>
                )
              })()}
            </div>
          )}
          {step === 3 && (
            <div className="form-stack">
              <div className="choice-grid compact">
                {skills.map((skill) => (
                  <button
                    key={skill}
                    className={
                      selected.includes(skill) ? "choice selected" : "choice"
                    }
                    onClick={() => toggle(skill)}
                  >
                    <span>{skill}</span>
                    {selected.includes(skill) && (
                      <Icon name="check" size={17} />
                    )}
                  </button>
                ))}
              </div>
              <label className="field coursework-field">
                <span>Relevant coursework</span>
                <input placeholder="e.g. CIT 384/L, COMP 182, cloud computing lab" />
              </label>
            </div>
          )}
          {step === 4 && (
            <div className="form-stack">
              <InlineSelect
                label="How often would you like to connect?"
                options={["Weekly", "Every other week", "Monthly"]}
                defaultValue="Every other week"
              />
              <InlineSelect
                label="Meeting preference"
                options={["Video or chat", "Video calls", "Chat only"]}
                defaultValue="Video or chat"
              />
            </div>
          )}
        </section>
      </main>
      <footer className="student-builder-footer">
          <div className="builder-actions">
            {step > 1 ? (
              <Button variant="ghost" onClick={() => changeStep(step - 1)}>
                Back
              </Button>
            ) : (
              <span />
            )}
            {step < 4 ? (
              <Button icon="arrow" onClick={() => changeStep(step + 1)}>
                Continue
              </Button>
            ) : (
              <Button icon="spark" onClick={() => navigate("discover")}>
                See my matches
              </Button>
            )}
          </div>
      </footer>
    </div>
  )
}

function MentorProfileBuilder({
  navigate,
}: {
  navigate: (screen: Screen) => void
}) {
  const [step, setStep] = useState(1)
  const [expertise, setExpertise] = useState([
    "Cloud architecture",
    "Career planning",
  ])
  const [styles, setStyles] = useState(["Goal-focused", "Encouraging"])
  const [verificationMethod, setVerificationMethod] =
    useState<"education" | "work" | "profile">("education")
  const [verificationValue, setVerificationValue] = useState("")
  const [codeSent, setCodeSent] = useState(false)
  const [verificationCode, setVerificationCode] = useState("")
  const [verified, setVerified] = useState(false)
  const [acceptingStudents, setAcceptingStudents] = useState(true)
  const [summaryMode, setSummaryMode] = useState<AIStateMode>("default")
  const [newExpertise, setNewExpertise] = useState("")
  const [expertiseOptions, setExpertiseOptions] = useState([
    "Cloud architecture",
    "Cybersecurity",
    "Software development",
    "Career planning",
    "Leadership",
    "Interview preparation",
  ])
  const styleOptions = [
    "Goal-focused",
    "Encouraging",
    "Direct feedback",
    "Project-based",
    "Open-ended",
    "Highly structured",
  ]
  const toggle = (
    value: string,
    selected: string[],
    update: (values: string[]) => void,
  ) =>
    update(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value],
    )
  const steps = [
    ["Your expertise", "What you can help with"],
    ["Your experience", "Your professional background"],
    ["Verification", "Confirm your identity"],
    ["Mentoring style", "How you support others"],
    ["Availability", "When you can connect"],
  ]
  const chooseVerification = (method: "education" | "work" | "profile") => {
    setVerificationMethod(method)
    setVerificationValue("")
    setVerificationCode("")
    setCodeSent(false)
    setVerified(false)
  }

  return (
    <div className="builder-page mentor-builder">
      <header className="builder-header">
        <Brand compact />
        <span>Mentor profile · Step {step} of 5</span>
      </header>
      <div className="builder-progress">
        <i style={{ width: `${step * 20}%` }} />
      </div>
      <main className="builder-main">
        <aside className="step-list">
          {steps.map(([label, description], index) => (
            <div
              key={label}
              className={
                step === index + 1
                  ? "step active"
                  : step > index + 1
                    ? "step complete"
                    : "step"
              }
            >
              <span>
                {step > index + 1 ? <Icon name="check" size={15} /> : index + 1}
              </span>
              <div>
                <strong>{label}</strong>
                <small>{description}</small>
              </div>
            </div>
          ))}
        </aside>
        <section className="builder-card">
          <div className="mentor-builder-kicker">
            <span className="role-icon brown">
              <Icon name="spark" />
            </span>
            <span>
              <strong>Become a mentor</strong>
              <small>
                Build a profile that helps the right people find you
              </small>
            </span>
          </div>
          <span className="eyebrow">Share what you know</span>
          <h1>
            {step === 1
              ? "What can you mentor others in?"
              : step === 2
                ? "Tell us about your experience"
                : step === 3
                  ? "Verify your background"
                  : step === 4
                    ? "How do you like to mentor?"
                    : "When are you available?"}
          </h1>
          <p>
            {step === 1
              ? "Choose the areas where you can offer practical, confident guidance."
              : "Your answers help us introduce you to mentees who fit your strengths and schedule."}
          </p>
          {step === 1 && (
            <>
              <div className="choice-grid">
                {expertiseOptions.map((item) => (
                  <button
                    className={
                      expertise.includes(item) ? "choice selected" : "choice"
                    }
                    key={item}
                    onClick={() => toggle(item, expertise, setExpertise)}
                  >
                    <span>{item}</span>
                    {expertise.includes(item) && (
                      <Icon name="check" size={17} />
                    )}
                  </button>
                ))}
              </div>
              <form
                className="add-expertise"
                onSubmit={(event) => {
                  event.preventDefault()
                  const value = newExpertise.trim()
                  if (!value || expertiseOptions.includes(value)) return
                  setExpertiseOptions((current) => [...current, value])
                  setExpertise((current) => [...current, value])
                  setNewExpertise("")
                }}
              >
                <label htmlFor="new-expertise">Add another area</label>
                <div>
                  <input
                    id="new-expertise"
                    value={newExpertise}
                    onChange={(event) => setNewExpertise(event.target.value)}
                    placeholder="e.g. Machine learning research"
                  />
                  <Button
                    type="submit"
                    variant="secondary"
                    disabled={!newExpertise.trim()}
                  >
                    Add area
                  </Button>
                </div>
              </form>
              <p className="selection-note">
                {expertise.length} areas selected
              </p>
            </>
          )}
          {step === 2 && (
            <div className="form-stack">
              <div className="field-pair">
                <label className="field">
                  <span>Current role</span>
                  <input placeholder="e.g. Senior Cloud Architect" />
                </label>
                <label className="field">
                  <span>Company or organization</span>
                  <input placeholder="e.g. Northstar Systems" />
                </label>
              </div>
              <InlineSelect
                label="Years of professional experience"
                options={[
                  "1–4 years",
                  "5–10 years",
                  "10–15 years",
                  "15+ years",
                ]}
                defaultValue="5–10 years"
              />
              <InlineSelect
                label="Current research openings"
                options={[
                  "No current openings",
                  "1 student opening",
                  "2 student openings",
                  "3+ student openings",
                ]}
                defaultValue="2 student openings"
              />
              <AIStateBar
                label="Publication summary draft state"
                mode={summaryMode}
                onChange={setSummaryMode}
              />
              <GeneratedSummaryBox
                initialSummary="Researches fault-tolerant distributed infrastructure and multi-region failover for civic and public-sector cloud platforms (3 recent IEEE publications)."
                sourceLabel="Drafted from 3 IEEE Cloud Computing publications (2023–2025)"
                editable
                defaultStatus="generated"
                mode={summaryMode}
              />
              <label className="field">
                <span>Your mentoring introduction</span>
                <textarea
                  placeholder="Share your professional journey and what motivates you to mentor..."
                  rows={4}
                />
              </label>
            </div>
          )}
          {step === 3 && (
            <div className="verification-flow">
              <div className="verification-options">
                <button
                  className={
                    verificationMethod === "education"
                      ? "verification-option selected"
                      : "verification-option"
                  }
                  onClick={() => chooseVerification("education")}
                >
                  <span className="verification-icon">
                    <Icon name="graduation" />
                  </span>
                  <span>
                    <strong>Education email</strong>
                    <small>Verify with your .edu institution email</small>
                  </span>
                  <i>
                    {verificationMethod === "education" && (
                      <Icon name="check" size={14} />
                    )}
                  </i>
                </button>
                <button
                  className={
                    verificationMethod === "work"
                      ? "verification-option selected"
                      : "verification-option"
                  }
                  onClick={() => chooseVerification("work")}
                >
                  <span className="verification-icon">
                    <Icon name="briefcase" />
                  </span>
                  <span>
                    <strong>Professional email</strong>
                    <small>Use your current organization email</small>
                  </span>
                  <i>
                    {verificationMethod === "work" && (
                      <Icon name="check" size={14} />
                    )}
                  </i>
                </button>
                <button
                  className={
                    verificationMethod === "profile"
                      ? "verification-option selected"
                      : "verification-option"
                  }
                  onClick={() => chooseVerification("profile")}
                >
                  <span className="verification-icon">
                    <Icon name="profile" />
                  </span>
                  <span>
                    <strong>Professional profile</strong>
                    <small>Connect an established career profile</small>
                  </span>
                  <i>
                    {verificationMethod === "profile" && (
                      <Icon name="check" size={14} />
                    )}
                  </i>
                </button>
              </div>
              <div className="verification-panel">
                {verified ? (
                  <div className="verification-success">
                    <span>
                      <Icon name="check" />
                    </span>
                    <div>
                      <strong>Background verified</strong>
                      <p>Your mentor profile will display a verified badge.</p>
                    </div>
                  </div>
                ) : verificationMethod === "profile" ? (
                  <>
                    <div className="trust-copy">
                      <Icon name="profile" />
                      <div>
                        <strong>Connect your professional profile</strong>
                        <p>
                          We’ll confirm your name, current role, and employment
                          history. We never post on your behalf.
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      icon="arrow"
                      className="full"
                      onClick={() => setVerified(true)}
                    >
                      Connect professional profile
                    </Button>
                  </>
                ) : (
                  <>
                    <label className="field">
                      <span>
                        {verificationMethod === "education"
                          ? "Institution email"
                          : "Organization email"}
                      </span>
                      <div className="verification-input">
                        <input
                          type="email"
                          value={verificationValue}
                          onChange={(event) =>
                            setVerificationValue(event.target.value)
                          }
                          placeholder={
                            verificationMethod === "education"
                              ? "name@university.edu"
                              : "name@company.com"
                          }
                        />
                        <Button
                          variant="secondary"
                          onClick={() => setCodeSent(true)}
                          disabled={!verificationValue.includes("@")}
                        >
                          {codeSent ? "Resend" : "Send code"}
                        </Button>
                      </div>
                    </label>
                    {codeSent && (
                      <div className="code-entry">
                        <label className="field">
                          <span>6-digit verification code</span>
                          <input
                            inputMode="numeric"
                            maxLength={6}
                            value={verificationCode}
                            onChange={(event) =>
                              setVerificationCode(
                                event.target.value.replace(/\D/g, ""),
                              )
                            }
                            placeholder="000000"
                          />
                        </label>
                        <Button
                          icon="check"
                          onClick={() => setVerified(true)}
                          disabled={verificationCode.length !== 6}
                        >
                          Verify
                        </Button>
                      </div>
                    )}
                    <p className="verification-help">
                      <Icon name="check" size={14} />
                      We use this only for verification and won’t show your
                      email publicly.
                    </p>
                  </>
                )}
              </div>
            </div>
          )}
          {step === 4 && (
            <div className="form-stack">
              <label className="field">
                <span>What do you look for in a student?</span>
                <textarea
                  rows={5}
                  placeholder="Describe the curiosity, preparation, or working style that makes a student a strong fit..."
                />
              </label>
              <div className="choice-grid compact">
                {styleOptions.map((item) => (
                  <button
                    className={
                      styles.includes(item) ? "choice selected" : "choice"
                    }
                    key={item}
                    onClick={() => toggle(item, styles, setStyles)}
                  >
                    <span>{item}</span>
                    {styles.includes(item) && <Icon name="check" size={17} />}
                  </button>
                ))}
              </div>
            </div>
          )}
          {step === 5 && (
            <div className="form-stack">
              <button
                className={
                  acceptingStudents
                    ? "accepting-toggle active"
                    : "accepting-toggle"
                }
                onClick={() => setAcceptingStudents(!acceptingStudents)}
                aria-pressed={acceptingStudents}
              >
                <span>
                  <strong>Accepting new students</strong>
                  <small>
                    {acceptingStudents
                      ? "Your profile can appear in student recommendations"
                      : "Your profile is temporarily hidden from discovery"}
                  </small>
                </span>
                <i />
              </button>
              <div className="availability-callout">
                <Icon name="clock" />
                <div>
                  <strong>Set a sustainable commitment</strong>
                  <p>
                    Most mentors start with one or two mentees and meet every
                    other week.
                  </p>
                </div>
              </div>
              <div className="field-pair">
                <InlineSelect
                  label="Meeting cadence"
                  options={["Weekly", "Every other week", "Monthly"]}
                  defaultValue="Every other week"
                />
                <InlineSelect
                  label="Session length"
                  options={["30 minutes", "45 minutes", "60 minutes"]}
                  defaultValue="45 minutes"
                />
              </div>
              <InlineSelect
                label="How many mentees can you support?"
                options={["1 mentee", "Up to 2 mentees", "Up to 3 mentees"]}
                defaultValue="Up to 2 mentees"
              />
            </div>
          )}
          <div className="builder-actions">
            {step > 1 ? (
              <Button variant="ghost" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            ) : (
              <span />
            )}
            {step < 5 ? (
              <Button
                icon="arrow"
                onClick={() => setStep(step + 1)}
                disabled={step === 3 && !verified}
              >
                Continue
              </Button>
            ) : (
              <Button icon="check" onClick={() => navigate("requirements")}>
                Publish mentor profile
              </Button>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

function PageHeading({
  eyebrow,
  title,
  copy,
  action,
}: {
  eyebrow?: string
  title: string
  copy?: string
  action?: ReactNode
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {copy && <p>{copy}</p>}
      </div>
      {action}
    </div>
  )
}

type MentorProfileTab = "overview" | "why"

function Discover({
  navigate,
  interestCount,
  onInterest,
  onUndo,
  onSelectMentor,
  index,
  setIndex,
  lastDecision,
  setLastDecision,
}: {
  navigate: (screen: Screen) => void
  interestCount: number
  onInterest: (mentor: typeof mentors[number]) => boolean
  onUndo: (mentor: typeof mentors[number]) => void
  onSelectMentor: (mentorIndex: number, tab: MentorProfileTab, mode: AIStateMode) => void
  index: number
  setIndex: React.Dispatch<React.SetStateAction<number>>
  lastDecision: "left" | "right" | null
  setLastDecision: (decision: "left" | "right" | null) => void
}) {
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [swipeDirection, setSwipeDirection] = useState<"left" | "right" | null>(
    null,
  )
  const [actionNotice, setActionNotice] = useState("")
  const [swipeError, setSwipeError] = useState(false)
  const [matchedMentor, setMatchedMentor] = useState<typeof mentors[number] | null>(null)
  const matchDialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (matchedMentor) matchDialog.current?.showModal()
  }, [matchedMentor])
  const [aiMode, setAiMode] = useState<AIStateMode>("default")
  const [coldStartVisible, setColdStartVisible] = useState(true)
  const [refreshingFeed, setRefreshingFeed] = useState(false)
  const [swipeCount, setSwipeCount] = useState(1)
  const dragStart = useRef<{ id: number; x: number; y: number } | null>(null)
  const mentor = mentors[index % mentors.length]
  const nextMentor = mentors[(index + 1) % mentors.length]
  const effectiveAiMode: AIStateMode = refreshingFeed
    ? "loading"
    : aiMode === "default" && mentor.confidence === "low"
      ? "low-confidence"
      : aiMode
  const completeSwipe = (direction: "left" | "right") => {
    if (swipeDirection) return
    if (!navigator.onLine) {
      setSwipeError(true)
      setDragX(0)
      return
    }
    setSwipeError(false)
    if (direction === "right" && interestCount >= 5) {
      setActionNotice(
        "You’re using all 5 interest slots. Withdraw one to keep exploring.",
      )
      window.setTimeout(() => setActionNotice(""), 3000)
      setDragX(0)
      return
    }
    setSwipeDirection(direction)
    setLastDecision(direction)
    if ("vibrate" in navigator) navigator.vibrate(12)
    const mutualMatch = direction === "right" && onInterest(mentor)
    if (direction === "right" && !mutualMatch) {
      setActionNotice(`Interest registered for ${mentor.name}`)
      window.setTimeout(() => setActionNotice(""), 2400)
    }
    window.setTimeout(() => {
      setSwipeDirection(null)
      setDragX(0)
      setSwipeCount((count) => count + 1)
      setIndex((value) => value + 1)
      if (mutualMatch) setMatchedMentor(mentor)
      setRefreshingFeed(true)
      window.setTimeout(() => {
        setRefreshingFeed(false)
      }, 360)
    }, 280)
  }
  const startDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (swipeDirection || dragStart.current || !event.isPrimary || event.button !== 0) return
    if (event.target instanceof Element && event.target.closest("button, a, input, select, textarea, [role='button']")) return
    dragStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    setDragging(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const moveDrag = (event: ReactPointerEvent<HTMLElement>) => {
    const start = dragStart.current
    if (!start || start.id !== event.pointerId || swipeDirection) return
    const x = event.clientX - start.x
    setDragX(Math.abs(x) > Math.abs(event.clientY - start.y) ? x : 0)
  }
  const cancelDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (dragStart.current?.id !== event.pointerId) return
    dragStart.current = null
    setDragging(false)
    setDragX(0)
  }
  const endDrag = (event: ReactPointerEvent<HTMLElement>) => {
    const start = dragStart.current
    if (!start || start.id !== event.pointerId) return
    const x = event.clientX - start.x
    cancelDrag(event)
    if (Math.abs(x) > 85 && Math.abs(x) > Math.abs(event.clientY - start.y)) {
      completeSwipe(x > 0 ? "right" : "left")
    }
  }
  const cardTransform = swipeDirection
    ? `translate3d(${
        swipeDirection === "right" ? "120vw" : "-120vw"
      }, 12px, 0) rotate(${swipeDirection === "right" ? 18 : -18}deg)`
    : `translate3d(${dragX}px, 0, 0) rotate(${dragX / 22}deg)`
  const openProfile = (tab: MentorProfileTab) => {
    onSelectMentor(index % mentors.length, tab, aiMode)
    navigate("mentor")
    window.scrollTo(0, 0)
  }
  const undoSwipe = () => {
    if (!lastDecision || index === 0 || swipeDirection) return
    if (lastDecision === "right") onUndo(mentors[index - 1])
    setIndex(index - 1)
    setLastDecision(null)
    setActionNotice("Last decision undone")
    window.setTimeout(() => setActionNotice(""), 1800)
  }
  const engineControls = (
    <AIStateBar
          label="Recommendation engine state"
          mode={aiMode}
          onChange={setAiMode}
          extraActions={
            <>
              <button
                type="button"
                className={coldStartVisible ? "ai-pill active" : "ai-pill"}
                onClick={() => setColdStartVisible((v) => !v)}
              >
                Cold-start banner
              </button>
              <button
                type="button"
                className={refreshingFeed ? "ai-pill active" : "ai-pill"}
                onClick={() => {
                  setRefreshingFeed(true)
                  window.setTimeout(() => setRefreshingFeed(false), 900)
                }}
              >
                Recompute feed
              </button>
            </>
          }
    />
  )
  const notices = (
    <>
        {coldStartVisible && (
          <div className="cold-start-banner" role="status">
            <div className="cold-start-icon">
              <Icon name="spark" size={18} />
            </div>
            <div className="cold-start-copy">
              <strong>
                Early calibration ({Math.min(swipeCount, 5)}/5 calibration
                swipes)
              </strong>
              <p>
                Right now recommendations run on semantic text similarity alone
                between your written goals and mentor publications. They will
                sharpen as you swipe and rate explanations.
              </p>
            </div>
            <button
              type="button"
              className="cold-start-dismiss"
              onClick={() => setColdStartVisible(false)}
            >
              Got it
            </button>
          </div>
        )}
        {refreshingFeed && (
          <div
            className="refreshing-feed-banner"
            role="status"
            aria-live="polite"
          >
            <Icon name="clock" size={16} />
            <div>
              <strong>Refreshing recommendations…</strong>
              <p>
                Recomputing semantic similarity and ranking after your latest
                swipe signal.
              </p>
            </div>
          </div>
        )}
        {swipeError && (
          <div className="swipe-error-banner" role="alert">
            <Icon name="close" size={18} />
            <div>
              <strong>We couldn’t save that swipe</strong>
              <p>Your connection dropped. Your interest slot wasn’t used.</p>
            </div>
            <Button variant="secondary" onClick={() => completeSwipe("right")}>
              Retry
            </Button>
          </div>
        )}
        {interestCount >= 5 && (
          <div className="slots-alert">
            <Icon name="heart" />
            <div>
              <strong>You’ve used all five interest slots</strong>
              <p>
                You can keep browsing, but withdraw a waiting interest before
                swiping right again.
              </p>
            </div>
          </div>
        )}
    </>
  )
  const examples = (
    <div
      className="example-switcher-bar"
      role="region"
      aria-label="Browse mentor swipe examples"
    >
      <div className="example-switcher-head">
        <span className="example-switcher-title">Swipe examples · {mentors.length} mentor profiles</span>
        <button type="button" className="example-reset-btn" onClick={() => { setLastDecision(null); setIndex(0); window.scrollTo(0, 0) }}>Reset to #1</button>
      </div>
      <div className="example-pill-row">
        {mentors.map((item, itemIndex) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={itemIndex === index}
            className={`example-profile-pill ${itemIndex === index ? "active" : ""} ${item.confidence === "low" ? "low-conf" : ""}`}
            onClick={() => { setLastDecision(null); setIndex(itemIndex); window.scrollTo(0, 0) }}
          >
            <span>#{itemIndex + 1} {item.name}</span>
            <small>{item.match}%{item.confidence === "low" ? " · Broader" : ""}</small>
          </button>
        ))}
      </div>
    </div>
  )
  return (
    <AppShell screen="discover" navigate={navigate}>
      <div className="page narrow discover-page card-first-discover">
        <PageHeading
          eyebrow="Curated for you"
          title="Meet your next mentor"
          copy="Based on your goals, interests, and working style."
          action={
            <span className={interestCount >= 5 ? "slot-counter full" : "slot-counter"}>
              <Icon name="requests" size={15} />
              {interestCount}/5 interest slots
            </span>
          }
        />
        {index >= mentors.length && (
          <div className="empty-state deck-empty">
            <span>
              <Icon name="discover" size={28} />
            </span>
            <h2>You’re caught up</h2>
            <p>
              You’ve reviewed every recommendation for now. New mentors will
              appear as research openings change.
            </p>
            <div className="discover-heading-actions">
              <Button
                variant="secondary"
                icon="back"
                onClick={undoSwipe}
                disabled={!lastDecision}
              >
                Undo last decision
              </Button>
              <Button icon="discover" onClick={() => { setLastDecision(null); setIndex(0) }}>
                Restart all {mentors.length} examples
              </Button>
            </div>
          </div>
        )}
        <div
          className={`swipe-layout ${
            index >= mentors.length ? "deck-hidden" : ""
          }`}
        >
          <div className="deck-progress" aria-label="Mentor deck progress">
            {mentors.map((item, itemIndex) => (
              <i
                className={itemIndex === index % mentors.length ? "active" : ""}
                key={item.name}
              />
            ))}
          </div>
          <div className="swipe-deck">
            <section className="mentor-card next-card" aria-hidden="true">
              <div className="mentor-hero">
                <Avatar
                  initials={nextMentor.initials}
                  color={nextMentor.color}
                  large
                />
                <div className="mentor-title">
                  <span>Up next</span>
                  <h2>{nextMentor.name}</h2>
                  <p>{nextMentor.role}</p>
                </div>
              </div>
            </section>
            <section
              className={`mentor-card active-card ${
                effectiveAiMode === "low-confidence"
                  ? "low-confidence-card"
                  : ""
              } ${dragging ? "dragging" : ""} ${
                swipeDirection ? `swiping-${swipeDirection}` : ""
              }`}
              onPointerDown={startDrag}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={cancelDrag}
              onLostPointerCapture={cancelDrag}
              style={{ transform: cardTransform }}
            >
              <div
                className="decision-stamp decision-like"
                style={{ opacity: Math.min(Math.max(dragX / 80, 0), 1) }}
              >
                Interested
              </div>
              <div
                className="decision-stamp decision-pass"
                style={{ opacity: Math.min(Math.max(-dragX / 80, 0), 1) }}
              >
                Pass
              </div>
              <div className="mentor-hero">
                <MatchScoreBadge
                  score={mentor.match}
                  confidence={mentor.confidence}
                  mode={effectiveAiMode}
                  onOpenHowMatchingWorks={() => navigate("how-matching-works")}
                  onExplain={() => openProfile("why")}
                />
                <Avatar initials={mentor.initials} color={mentor.color} large />
                <div className="mentor-title">
                  <span>Research mentor</span>
                  <h2>{mentor.name}</h2>
                  <p>
                    {mentor.role} · {mentor.company}
                  </p>
                  <small>
                    <Icon name="location" size={15} /> {mentor.location}
                  </small>
                </div>
              </div>
              <div className="mentor-body">
                <p className="mentor-bio">“{mentor.bio}”</p>
                <button
                  className="view-profile"
                  onClick={() => openProfile("overview")}
                >
                  View full profile <Icon name="arrow" size={17} />
                </button>
              </div>
            </section>
          </div>
          <div className="swipe-actions">
            <button
              className="circle-action pass"
              onClick={() => completeSwipe("left")}
              aria-label="Pass"
            >
              <Icon name="close" size={25} />
              <span>Pass</span>
            </button>
            <button
              className="circle-action undo"
              onClick={undoSwipe}
              aria-label="Undo last decision"
              disabled={!lastDecision || index === 0 || Boolean(swipeDirection)}
            >
              <Icon name="back" size={22} />
              <span>Undo</span>
            </button>
            <button
              className="circle-action accept"
              onClick={() => completeSwipe("right")}
              aria-label="Interested"
            >
              <Icon name="check" size={22} />
              <span>Interested</span>
            </button>
          </div>
          <p className="swipe-tip">
            <span className="mobile-swipe-copy">
              Swipe left to pass · right if interested
            </span>
            <span className="desktop-swipe-copy">
              Swipe left to pass <i>·</i> swipe right if interested
            </span>
          </p>
        </div>
        {notices}
        <details className="demo-controls">
          <summary>Demo controls</summary>
          {engineControls}
          {examples}
        </details>
        {actionNotice && (
          <div className="action-toast" role="status">
            <span>
              <Icon name="check" size={16} />
            </span>
            {actionNotice}
          </div>
        )}
        {matchedMentor && (
          <dialog ref={matchDialog} className="celebration-card" aria-labelledby="match-title" onClose={() => setMatchedMentor(null)}>
              <div className="celebration-orbit">
                <Avatar initials="AR" color="avatar-navy" large />
                <span className="connection-emblem" aria-hidden="true">🤝</span>
                <Avatar initials={matchedMentor.initials} color={matchedMentor.color} large />
              </div>
              <h2 id="match-title">Mentorship connection confirmed</h2>
              <p>
                You and {matchedMentor.name} both expressed interest in mentorship. You can now connect.
              </p>
              <Button
                className="full"
                icon="message"
                onClick={() => {
                  matchDialog.current?.close()
                  navigate("matches")
                }}
              >
                View matches
              </Button>
              <Button
                className="full"
                variant="ghost"
                onClick={() => matchDialog.current?.close()}
              >
                Continue exploring
              </Button>
          </dialog>
        )}
      </div>
    </AppShell>
  )
}

function MyInterests({
  navigate,
  interests,
  onWithdraw,
}: {
  navigate: (screen: Screen) => void
  interests: Interest[]
  onWithdraw: (id: number) => void
}) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 500)
    return () => window.clearTimeout(timer)
  }, [])
  const activeCount = interests.filter(
    (interest) => interest.status === "Waiting",
  ).length
  return (
    <AppShell screen="interests" navigate={navigate}>
      <div className="page medium">
        <PageHeading
          eyebrow="Your outreach"
          title="My interests"
          copy="Track mentors you’ve expressed interest in and see what happens next."
          action={
            <span
              className={
                activeCount >= 5 ? "slot-counter full" : "slot-counter"
              }
            >
              <Icon name="heart" size={15} />
              {activeCount}/5 active
            </span>
          }
        />
        {activeCount >= 5 && (
          <div className="slots-alert">
            <Icon name="heart" />
            <div>
              <strong>All five interest slots are in use</strong>
              <p>
                Withdraw a waiting request or wait for a response before swiping
                right on another mentor.
              </p>
            </div>
          </div>
        )}
        {loading ? (
          <div className="list-skeleton" aria-label="Loading interests">
            {[1, 2, 3].map((item) => (
              <div key={item}>
                <i />
                <span />
                <strong />
              </div>
            ))}
          </div>
        ) : interests.length ? (
          <div className="interest-list">
            {interests.map((interest) => (
              <article className="interest-row" key={interest.id}>
                <Avatar
                  initials={interest.mentor
                    .split(" ")
                    .map((part) => part[0])
                    .slice(-2)
                    .join("")}
                />
                <div className="interest-person">
                  <h2>{interest.mentor}</h2>
                  <p>{interest.department}</p>
                </div>
                <div className="interest-reason">
                  <small>Why you matched</small>
                  <strong>
                    <Icon name="spark" size={14} />
                    {interest.reason}
                  </strong>
                </div>
                <span
                  className={`interest-status ${interest.status.toLowerCase()}`}
                >
                  {interest.status}
                </span>
                {interest.status === "Waiting" && (
                  <button
                    className="withdraw-button"
                    onClick={() => onWithdraw(interest.id)}
                  >
                    Withdraw
                  </button>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span>
              <Icon name="heart" size={28} />
            </span>
            <h2>No interests yet</h2>
            <p>Mentors you swipe right on will appear here.</p>
            <Button onClick={() => navigate("discover")}>
              Browse recommendations
            </Button>
          </div>
        )}
      </div>
    </AppShell>
  )
}

function StudentProfile({ navigate }: { navigate: (screen: Screen) => void }) {
  const [editing, setEditing] = useState(false)
  const studentPersonas = [
    {
      name: "Alex Rivera",
      initials: "AR",
      color: "avatar-navy",
      majorLine: "Computer Information Technology · Class of 2026",
      campus: "California State University, Northridge",
      longGoal:
        "I’m interested in how cloud systems can make public services more reliable. I want to build stronger distributed-systems fundamentals, contribute to applied research, and learn how researchers turn ambiguous problems into testable projects.",
      themes: [
        "Reliability engineering",
        "Public-interest infrastructure",
        "Distributed systems",
        "Applied systems research",
      ],
      overlap: ["Cloud computing", "Networking", "Python", "CIT 384/L"],
      availability: "Tuesday and Thursday evenings · Pacific Time",
    },
    ...studentProfiles,
  ]
  const [personaIndex, setPersonaIndex] = useState(0)
  const activeStudent = studentPersonas[personaIndex] || studentPersonas[0]
  return (
    <AppShell screen="student-profile" navigate={navigate}>
      <div className="page medium">
        <PageHeading
          eyebrow="Student profile"
          title="Your matching profile"
          copy="Keep this current so recommendations reflect what you want to explore."
          action={
            <div className="discover-heading-actions">
              <Button
                variant="secondary"
                icon="spark"
                onClick={() => navigate("how-matching-works")}
              >
                How matching & privacy work
              </Button>
              <Button
                variant="secondary"
                icon={editing ? "check" : "edit"}
                onClick={() => setEditing(!editing)}
              >
                {editing ? "Save profile" : "Edit profile"}
              </Button>
            </div>
          }
        />
        <div
          className="example-switcher-bar"
          role="region"
          aria-label="Preview student profile examples"
        >
          <div className="example-switcher-head">
            <span className="example-switcher-title">
              <Icon name="profile" size={15} />
              Student profile examples ({personaIndex + 1} of{" "}
              {studentPersonas.length})
            </span>
          </div>
          <div className="example-pill-row">
            {studentPersonas.map((item, idx) => (
              <button
                key={item.name}
                type="button"
                className={`example-profile-pill ${
                  idx === personaIndex ? "active" : ""
                }`}
                onClick={() => setPersonaIndex(idx)}
              >
                <span>{item.name}</span>
                <small>{item.majorLine.split("·")[0].trim()}</small>
              </button>
            ))}
          </div>
        </div>
        <section className="student-profile-hero">
          <Avatar
            initials={activeStudent.initials}
            color={activeStudent.color}
            large
          />
          <div>
            <span className="verified-pill">
              <Icon name="check" size={13} /> University verified
            </span>
            <h2>{activeStudent.name}</h2>
            <p>{activeStudent.majorLine}</p>
            <small>{activeStudent.campus}</small>
          </div>
        </section>
        <section className="content-card profile-writing-card">
          <div className="profile-section-head">
            <div>
              <span className="eyebrow">Primary matching signal</span>
              <h2>Interests and goals</h2>
            </div>
            <Icon name="spark" />
          </div>
          {editing ? (
            <textarea
              rows={8}
              key={activeStudent.name}
              defaultValue={activeStudent.longGoal}
            />
          ) : (
            <p>{activeStudent.longGoal}</p>
          )}
          <div className="detected-theme-chips profile-themes">
            <span className="theme-picker-title">
              <Icon name="spark" size={14} /> Themes we are picking up:
            </span>
            {activeStudent.themes.map((theme) => (
              <span className="theme-chip" key={theme}>
                <Icon name="check" size={14} />
                {theme}
              </span>
            ))}
          </div>
        </section>
        <div className="profile-detail-grid">
          <section className="content-card">
            <h2>Skills and coursework</h2>
            <div className="tag-row">
              {activeStudent.overlap.map((item) => (
                <span className="tag" key={item}>
                  {item}
                </span>
              ))}
            </div>
          </section>
          <section className="content-card">
            <h2>Availability</h2>
            <p>{activeStudent.availability}</p>
          </section>
        </div>
      </div>
    </AppShell>
  )
}

function MentorDetail({
  navigate,
  mentorIndex,
  initialTab,
  initialMode,
}: {
  navigate: (screen: Screen) => void
  mentorIndex: number
  initialTab: MentorProfileTab
  initialMode: AIStateMode
}) {
  const [tab, setTab] = useState(initialTab)
  const [aiMode, setAiMode] = useState(initialMode)
  const activeMentor = mentors[mentorIndex % mentors.length] || mentors[0]
  const effectiveMode: AIStateMode =
    aiMode === "default" && activeMentor.confidence === "low"
      ? "low-confidence"
      : aiMode
  return (
    <AppShell screen="mentor" navigate={navigate}>
      <div className="page mentor-detail-page">
        <button className="back-link" onClick={() => { navigate("discover"); window.scrollTo(0, 0) }}>
          <Icon name="back" size={19} /> Back to discover
        </button>
        <section className="detail-hero">
          <Avatar
            initials={activeMentor.initials}
            color={activeMentor.color}
            large
          />
          <div className="detail-title">
            <MatchScoreBadge
              score={activeMentor.match}
              confidence={activeMentor.confidence}
              mode={effectiveMode}
              onOpenHowMatchingWorks={() => navigate("how-matching-works")}
            />
            <h1>{activeMentor.name}</h1>
            <p>
              {activeMentor.role} at {activeMentor.company}
            </p>
            <small>
              <Icon name="location" size={15} /> {activeMentor.location} ·
              Available {activeMentor.availability.toLowerCase()}
            </small>
          </div>
          <Button icon="heart" onClick={() => navigate("matches")}>
            Request mentorship
          </Button>
        </section>
        <div className="mentor-profile-tabs" role="tablist" aria-label="Mentor profile">
          {(["overview", "why"] as const).map((item) => (
            <button
              key={item}
              id={`mentor-tab-${item}`}
              type="button"
              role="tab"
              aria-selected={tab === item}
              aria-controls={`mentor-panel-${item}`}
              tabIndex={tab === item ? 0 : -1}
              onClick={() => setTab(item)}
              onKeyDown={(event) => {
                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
                event.preventDefault()
                const next = event.key === "Home" ? "overview" : event.key === "End" ? "why" : item === "overview" ? "why" : "overview"
                setTab(next)
                document.getElementById(`mentor-tab-${next}`)?.focus()
              }}
            >
              {item === "overview" ? "Overview" : "Why you match"}
            </button>
          ))}
        </div>
        <div id="mentor-panel-why" role="tabpanel" aria-labelledby="mentor-tab-why" tabIndex={0} hidden={tab !== "why"}>
            <section className="content-card">
              <h2>Semantic match explanation</h2>
              <SemanticMatchExplanation
                studentPhrase={activeMentor.studentPhrase}
                mentorPhrase={activeMentor.mentorPhrase}
                concept={activeMentor.concept}
                confidence={activeMentor.confidence}
                mode={effectiveMode}
              />
            </section>
        </div>
        <div id="mentor-panel-overview" role="tabpanel" aria-labelledby="mentor-tab-overview" tabIndex={0} hidden={tab !== "overview"}>
        <div className="detail-grid">
          <div className="detail-main">
            <section className="content-card">
              <h2>Research summary from publications</h2>
              <GeneratedSummaryBox
                key={activeMentor.name}
                initialSummary={activeMentor.generatedSummary}
                sourceLabel={activeMentor.summarySource}
                editable={false}
                defaultStatus="approved"
                mode={effectiveMode}
              />
            </section>
            <section className="content-card">
              <h2>About {activeMentor.name.split(" ").slice(-1)[0]}</h2>
              <p>“{activeMentor.bio}”</p>
              {activeMentor.about.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
            <section className="content-card">
              <h2>How I can help</h2>
              <div className="tag-row">
                {activeMentor.tags.map((tag) => (
                  <span className="tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </section>
            <section className="content-card">
              <h2>Mentoring approach</h2>
              <div className="approach-list">
                <span>
                  <i>
                    <Icon name="target" />
                  </i>
                  <div>
                    <strong>Goal-focused</strong>
                    <p>
                      Clear milestones and useful next steps after every
                      conversation.
                    </p>
                  </div>
                </span>
                <span>
                  <i>
                    <Icon name="message" />
                  </i>
                  <div>
                    <strong>Open and candid</strong>
                    <p>
                      Direct, encouraging feedback in a judgment-free space.
                    </p>
                  </div>
                </span>
              </div>
            </section>
          </div>
          <aside className="detail-side">
            <section className="content-card facts">
              <h3>At a glance</h3>
              <span>
                <Icon name="briefcase" />
                <div>
                  <strong>{activeMentor.experience}</strong>
                  <small>Industry experience</small>
                </div>
              </span>
              <span>
                <Icon name="users" />
                <div>
                  <strong>{activeMentor.mentored}</strong>
                  <small>Mentored so far</small>
                </div>
              </span>
              <span>
                <Icon name="clock" />
                <div>
                  <strong>{activeMentor.sessionLength}</strong>
                  <small>Typical session</small>
                </div>
              </span>
            </section>
            <section className="quote-card">“{activeMentor.quote}”</section>
          </aside>
        </div>
        </div>
        <details className="demo-controls">
          <summary>Demo controls</summary>
          <AIStateBar label="Mentor detail AI surfaces" mode={aiMode} onChange={setAiMode} />
        </details>
      </div>
    </AppShell>
  )
}

function Requests({
  navigate,
  onSelectStudent,
}: {
  navigate: (screen: Screen) => void
  onSelectStudent: (index: number) => void
}) {
  const [queueMode, setQueueMode] = useState<AIStateMode>("default")
  const [sortOrder, setSortOrder] =
    useState<"semantic-fit" | "recent" | "graduation" | "coursework">(
      "semantic-fit",
    )
  const [requests, setRequests] = useState(studentProfiles)
  const sortedRequests = [...requests].sort((a, b) => {
    if (sortOrder === "recent") return a.recencyRank - b.recencyRank
    if (sortOrder === "graduation") return a.gradRank - b.gradRank
    if (sortOrder === "coursework") return a.courseworkRank - b.courseworkRank
    return b.fitScore - a.fitScore
  })
  return (
    <AppShell screen="requests" navigate={navigate} role="mentor">
      <div className="page">
        <PageHeading
          eyebrow="Mentor workspace"
          title="Connection requests"
          copy={`${requests.length} people would like to learn from you.`}
          action={
            <div className="queue-sort-controls">
              <label className="queue-sort-label" htmlFor="queue-sort">
                Sort / override ranking
              </label>
              <div
                className="queue-sort-pills"
                id="queue-sort"
                role="group"
                aria-label="Sort review queue"
              >
                {([
                  ["semantic-fit", "AI Fit (Default)"],
                  ["coursework", "Coursework readiness"],
                  ["recent", "Most recent swipe"],
                  ["graduation", "Graduation year"],
                ] as const).map(([id, text]) => (
                  <button
                    key={id}
                    type="button"
                    className={
                      sortOrder === id ? "sort-pill active" : "sort-pill"
                    }
                    onClick={() => setSortOrder(id)}
                  >
                    {text}
                  </button>
                ))}
              </div>
            </div>
          }
        />
        <AIStateBar
          label="Review queue intelligence state"
          mode={queueMode}
          onChange={setQueueMode}
        />
        {queueMode === "loading" ? (
          <div
            className="list-skeleton"
            aria-label="Recomputing student rank order"
          >
            {[1, 2, 3].map((item) => (
              <div key={item}>
                <i />
                <span />
                <strong />
              </div>
            ))}
          </div>
        ) : sortedRequests.length ? (
          <div className="request-list">
            {sortedRequests.map((request, index) => (
              <section
                className={`request-card ${
                  queueMode === "low-confidence" || request.confidence === "low"
                    ? "low-confidence-card"
                    : ""
                }`}
                key={request.name}
              >
                <div className="request-person">
                  <Avatar initials={request.initials} color={request.color} />
                  <div>
                    <h2>
                      #{index + 1} · {request.name}
                    </h2>
                    <p>{request.title}</p>
                    <small>Requested {request.requestedAt}</small>
                  </div>
                  <MatchScoreBadge
                    score={request.fitScore}
                    confidence={request.confidence}
                    mode={queueMode}
                    onOpenHowMatchingWorks={() =>
                      navigate("how-matching-works")
                    }
                  />
                </div>
                <div className="request-goal">
                  <div className="rank-reasoning-box">
                    <span className="rank-reason-badge">
                      <Icon name="target" size={14} />
                      Why ranked #{index + 1} (
                      {sortOrder === "semantic-fit"
                        ? "AI semantic fit"
                        : `Overridden: ${sortOrder}`}
                      )
                    </span>
                    <p>{request.rankReason}</p>
                  </div>
                  <SemanticMatchExplanation
                    studentPhrase={request.studentPhrase}
                    mentorPhrase={request.mentorPhrase}
                    concept={request.concept}
                    confidence={request.confidence}
                    mode={queueMode}
                    showFeedback={false}
                  />
                </div>
                <div className="request-actions">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      const foundIdx = studentProfiles.findIndex(
                        (s) => s.name === request.name,
                      )
                      onSelectStudent(foundIdx >= 0 ? foundIdx : 0)
                      navigate("student-detail")
                    }}
                  >
                    View profile
                  </Button>
                  <Button
                    variant="pass"
                    onClick={() =>
                      setRequests((items) =>
                        items.filter((item) => item.name !== request.name),
                      )
                    }
                  >
                    Decline
                  </Button>
                  <Button
                    variant="accept"
                    icon="check"
                    onClick={() => navigate("matches")}
                  >
                    Accept request
                  </Button>
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span>
              <Icon name="requests" size={28} />
            </span>
            <h2>You’re all caught up</h2>
            <p>New connection requests will appear here.</p>
          </div>
        )}
      </div>
    </AppShell>
  )
}

function StudentDetail({
  navigate,
  studentIndex,
  onSelectStudent,
}: {
  navigate: (screen: Screen) => void
  studentIndex: number
  onSelectStudent: (index: number) => void
}) {
  const [detailMode, setDetailMode] = useState<AIStateMode>("default")
  const student =
    studentProfiles[studentIndex % studentProfiles.length] || studentProfiles[0]
  const effectiveMode: AIStateMode =
    detailMode === "default" && student.confidence === "low"
      ? "low-confidence"
      : detailMode
  return (
    <AppShell screen="student-detail" navigate={navigate} role="mentor">
      <div className="page medium">
        <button className="back-link" onClick={() => navigate("requests")}>
          <Icon name="back" size={19} /> Back to review queue
        </button>
        <div
          className="example-switcher-bar"
          role="region"
          aria-label="Browse student profiles"
        >
          <div className="example-switcher-head">
            <span className="example-switcher-title">
              <Icon name="users" size={15} />
              Browse student requests ({studentIndex + 1} of{" "}
              {studentProfiles.length})
            </span>
          </div>
          <div className="example-pill-row">
            {studentProfiles.map((item, idx) => (
              <button
                key={item.name}
                type="button"
                className={`example-profile-pill ${
                  idx === studentIndex ? "active" : ""
                } ${item.confidence === "low" ? "low-conf" : ""}`}
                onClick={() => onSelectStudent(idx)}
              >
                <span>{item.name}</span>
                <small>
                  {item.fitScore}%
                  {item.confidence === "low" ? " · Broader" : ""}
                </small>
              </button>
            ))}
          </div>
        </div>
        <AIStateBar
          label="Student match explanation state"
          mode={detailMode}
          onChange={setDetailMode}
        />
        <section className="student-detail-hero">
          <Avatar initials={student.initials} color={student.color} large />
          <div>
            <span className="verified-pill">
              <Icon name="check" size={13} /> University verified
            </span>
            <h1>{student.name}</h1>
            <p>{student.majorLine}</p>
            <small>{student.campus}</small>
          </div>
          <MatchScoreBadge
            score={student.fitScore}
            confidence={student.confidence}
            mode={effectiveMode}
            onOpenHowMatchingWorks={() => navigate("how-matching-works")}
          />
        </section>
        <div className="detail-grid">
          <div className="detail-main">
            <section className="content-card profile-writing-card">
              <span className="eyebrow">Student’s goals</span>
              <h2>What {student.name.split(" ")[0]} wants to explore</h2>
              <p>{student.longGoal}</p>
              <div className="detected-theme-chips profile-themes">
                <span className="theme-picker-title">
                  <Icon name="spark" size={14} /> Detected goal themes:
                </span>
                {student.themes.map((theme) => (
                  <span className="theme-chip" key={theme}>
                    <Icon name="check" size={14} />
                    {theme}
                  </span>
                ))}
              </div>
            </section>
            <section className="content-card">
              <h2>Skills and coursework</h2>
              <div className="tag-row">
                {student.overlap.map((item) => (
                  <span className="tag" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            </section>
          </div>
          <aside className="detail-side">
            <section className="content-card match-explanation">
              <SemanticMatchExplanation
                studentPhrase={student.studentPhrase}
                mentorPhrase={student.mentorPhrase}
                concept={student.concept}
                confidence={student.confidence}
                mode={effectiveMode}
              />
            </section>
            <div className="student-decision-actions">
              <Button variant="pass" onClick={() => navigate("requests")}>
                Pass
              </Button>
              <Button
                variant="accept"
                icon="check"
                onClick={() => navigate("matches")}
              >
                Accept student
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  )
}

function Requirements({
  navigate,
  availability,
  setAvailability,
}: {
  navigate: (screen: Screen) => void
  availability: Availability
  setAvailability: (availability: Availability) => void
}) {
  const [summaryMode, setSummaryMode] = useState<AIStateMode>("default")
  const days = [
    ["Mon", "Monday"],
    ["Tue", "Tuesday"],
    ["Wed", "Wednesday"],
    ["Thu", "Thursday"],
    ["Fri", "Friday"],
    ["Sat", "Saturday"],
    ["Sun", "Sunday"],
  ]
  const [rules, setRules] = useState([
    {
      label: "Areas I can mentor",
      value: "Cloud architecture, career planning, AWS",
    },
    {
      label: "Preferred experience level",
      value: "Students and early-career professionals",
    },
    { label: "Meeting cadence", value: "Every other week · 45 minutes" },
    {
      label: "Communication style",
      value: "Direct, structured, and encouraging",
    },
  ])
  const [draftAvailability, setDraftAvailability] = useState(availability)
  const {
    days: availableDays,
    startTime,
    endTime,
    timezone,
  } = draftAvailability
  const [availabilitySaved, setAvailabilitySaved] = useState(true)
  const toggleDay = (day: string) => {
    setDraftAvailability({
      ...draftAvailability,
      days: availableDays.includes(day)
        ? availableDays.filter((item) => item !== day)
        : [...availableDays, day],
    })
    setAvailabilitySaved(false)
  }
  const addRule = () =>
    setRules((items) => [
      ...items,
      {
        label: "New preference",
        value: "Click edit to describe your preference",
      },
    ])
  return (
    <AppShell screen="requirements" navigate={navigate} role="mentor">
      <div className="page medium">
        <PageHeading
          eyebrow="Mentor profile"
          title="Mentoring preferences"
          copy="Help us send you requests from people you’re best equipped to support."
          action={
            <div className="discover-heading-actions">
              <Button
                variant="secondary"
                icon="spark"
                onClick={() => navigate("how-matching-works")}
              >
                How matching & privacy work
              </Button>
              <Button variant="secondary" icon="edit" onClick={addRule}>
                Add preference
              </Button>
            </div>
          }
        />
        <section className="profile-summary">
          <Avatar initials="MC" large />
          <div>
            <h2>Dr. Maya Chen</h2>
            <p>Senior Cloud Architect · Mentor</p>
            <span className="status-dot">Profile active</span>
          </div>
          <div className="profile-score">
            <strong>92%</strong>
            <small>Profile strength</small>
          </div>
        </section>
        <section className="content-card generated-profile-section">
          <div className="rules-head">
            <div>
              <h2>Publication-drafted research summary</h2>
              <p>
                Generated from your publications and clearly marked for
                students. Never shown as first-person writing unless you edit or
                approve it.
              </p>
            </div>
          </div>
          <AIStateBar
            label="Summary draft state"
            mode={summaryMode}
            onChange={setSummaryMode}
          />
          <GeneratedSummaryBox
            initialSummary={mentors[0].generatedSummary}
            sourceLabel={mentors[0].summarySource}
            editable
            defaultStatus="generated"
            mode={summaryMode}
          />
        </section>
        <section className="rules-card">
          <div className="rules-head">
            <div>
              <h2>Your matching criteria</h2>
              <p>These preferences shape who can request you as a mentor.</p>
            </div>
            <span>{rules.length} preferences</span>
          </div>
          {rules.map((rule, index) => (
            <div className="rule-row" key={`${rule.label}-${index}`}>
              <span className="rule-number">{index + 1}</span>
              <div>
                <small>{rule.label}</small>
                <strong>{rule.value}</strong>
              </div>
              <button aria-label={`Edit ${rule.label}`}>
                <Icon name="edit" size={18} />
              </button>
            </div>
          ))}
        </section>
        <section className="availability-card">
          <div className="availability-head">
            <div className="availability-title">
              <span>
                <Icon name="calendar" size={20} />
              </span>
              <div>
                <h2>Manage availability</h2>
                <p>
                  Choose when mentees can request mentorship meetings with you.
                </p>
              </div>
            </div>
            <span
              className={
                availableDays.length
                  ? "availability-status"
                  : "availability-status paused"
              }
            >
              {availableDays.length
                ? "Accepting meetings"
                : "Availability paused"}
            </span>
          </div>
          <div className="availability-body">
            <fieldset className="day-picker">
              <legend>Available days</legend>
              <div>
                {days.map(([shortDay, fullDay]) => (
                  <button
                    type="button"
                    className={
                      availableDays.includes(fullDay)
                        ? "day-button selected"
                        : "day-button"
                    }
                    aria-pressed={availableDays.includes(fullDay)}
                    aria-label={fullDay}
                    onClick={() => toggleDay(fullDay)}
                    key={fullDay}
                  >
                    <span>{shortDay}</span>
                    <small>{fullDay.slice(0, 1)}</small>
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="availability-fields">
              <InlineSelect
                label="From"
                options={[
                  "8:00 AM",
                  "9:00 AM",
                  "12:00 PM",
                  "3:00 PM",
                  "5:00 PM",
                  "6:00 PM",
                ]}
                defaultValue={startTime}
                value={startTime}
                onChange={(value) => {
                  setDraftAvailability({
                    ...draftAvailability,
                    startTime: value,
                  })
                  setAvailabilitySaved(false)
                }}
              />
              <span className="time-divider">to</span>
              <InlineSelect
                label="Until"
                options={[
                  "12:00 PM",
                  "3:00 PM",
                  "5:00 PM",
                  "6:00 PM",
                  "8:00 PM",
                  "9:00 PM",
                ]}
                defaultValue={endTime}
                value={endTime}
                onChange={(value) => {
                  setDraftAvailability({
                    ...draftAvailability,
                    endTime: value,
                  })
                  setAvailabilitySaved(false)
                }}
              />
              <div className="timezone-field">
                <InlineSelect
                  label="Time zone"
                  options={[
                    "Pacific Time (PT)",
                    "Mountain Time (MT)",
                    "Central Time (CT)",
                    "Eastern Time (ET)",
                  ]}
                  defaultValue={timezone}
                  value={timezone}
                  onChange={(value) => {
                    setDraftAvailability({
                      ...draftAvailability,
                      timezone: value,
                    })
                    setAvailabilitySaved(false)
                  }}
                />
              </div>
            </div>
            <div className="availability-summary">
              <div>
                <Icon name="clock" size={18} />
                <p>
                  {availableDays.length
                    ? `${availableDays.join(", ")} · ${startTime}–${endTime}`
                    : "Select at least one day to accept meeting requests."}
                  <small>{timezone}</small>
                </p>
              </div>
              <Button
                variant={availabilitySaved ? "secondary" : "primary"}
                icon={availabilitySaved ? "check" : undefined}
                onClick={() => {
                  setAvailability(draftAvailability)
                  setAvailabilitySaved(true)
                }}
                disabled={availableDays.length === 0}
              >
                {availabilitySaved ? "Availability saved" : "Save availability"}
              </Button>
            </div>
          </div>
        </section>
        <div className="save-bar">
          <span className={availabilitySaved ? "" : "unsaved"}>
            <Icon name="check" size={17} />{" "}
            {availabilitySaved ? "All changes saved" : "Unsaved changes"}
          </span>
          <Button onClick={() => navigate("discover")}>
            Preview my profile
          </Button>
        </div>
      </div>
    </AppShell>
  )
}

function Matches({
  navigate,
  availability,
  meetings,
  onScheduleMeeting,
  role,
}: {
  navigate: (screen: Screen) => void
  availability: Availability
  meetings: Meeting[]
  onScheduleMeeting: (meeting: Meeting) => void
  role: "student" | "mentor"
}) {
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [selectedDay, setSelectedDay] = useState(availability.days[0] || "")
  const [selectedTime, setSelectedTime] = useState(availability.startTime)
  const [meetingBooked, setMeetingBooked] = useState(false)
  const toMinutes = (time: string) => {
    const [clock, period] = time.split(" ")
    const [hours, minutes] = clock.split(":").map(Number)
    return ((hours % 12) + (period === "PM" ? 12 : 0)) * 60 + minutes
  }
  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    return `${hours % 12 || 12}:00 ${hours >= 12 ? "PM" : "AM"}`
  }
  const timeSlots: string[] = []
  for (
    let minutes = toMinutes(availability.startTime);
    minutes < toMinutes(availability.endTime);
    minutes += 60
  ) {
    timeSlots.push(formatTime(minutes))
  }
  const openSchedule = () => {
    setSelectedDay(availability.days[0] || "")
    setSelectedTime(timeSlots[0] || availability.startTime)
    setMeetingBooked(false)
    setScheduleOpen(true)
  }
  const nextDateForDay = (dayName: string) => {
    const weekdays = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ]
    const date = new Date()
    const targetDay = weekdays.indexOf(dayName)
    const daysAhead = (targetDay - date.getDay() + 7) % 7 || 7
    date.setDate(date.getDate() + daysAhead)
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    })
  }
  const requestMeeting = () => {
    onScheduleMeeting({
      id: Date.now(),
      mentor: "Dr. Maya Chen",
      date: nextDateForDay(selectedDay),
      time: selectedTime,
      status: "Pending",
    })
    setMeetingBooked(true)
  }
  const recentConnections =
    role === "student"
      ? mentors.slice(1)
      : [
          {
            name: "Jordan Lee",
            initials: "JL",
            role: "CIT student · Cybersecurity",
            color: "avatar-navy",
          },
          {
            name: "Nina Torres",
            initials: "NT",
            role: "IT Support Specialist · Cloud",
            color: "avatar-brown",
          },
        ]
  return (
    <AppShell screen="matches" navigate={navigate} role={role}>
      <div className="page">
        <PageHeading
          eyebrow="Your network"
          title="Matches"
          copy="Keep the conversation going with your mentorship connections."
          action={
            <label className="search-box">
              <Icon name="search" size={18} />
              <input placeholder="Search matches" />
            </label>
          }
        />
        <section className="match-featured">
          <div className="match-person">
            <div className="online-wrap">
              <Avatar initials={role === "student" ? "MC" : "AR"} large />
              <i />
            </div>
            <div>
              <span className="eyebrow">Active mentorship</span>
              <h2>{role === "student" ? "Dr. Maya Chen" : "Alex Rivera"}</h2>
              <p>
                {role === "student"
                  ? "Senior Cloud Architect · Northstar Systems"
                  : "CIT student · Cloud systems"}
              </p>
            </div>
          </div>
          <div className="next-session">
            <Icon name="calendar" />
            <span>
              <small>Next session</small>
              <strong>Thursday, 3:00 PM</strong>
            </span>
          </div>
          <div className="featured-actions">
            {role === "student" && (
              <Button
                variant="secondary"
                icon="calendar"
                onClick={openSchedule}
              >
                Schedule meeting
              </Button>
            )}
            <Button icon="message" onClick={() => navigate("conversation")}>
              Open conversation
            </Button>
          </div>
        </section>
        {role === "student" && (
          <section className="meetings-section">
            <div className="meetings-heading">
              <div>
                <h2>My Meetings</h2>
                <p>Upcoming sessions and requests awaiting confirmation.</p>
              </div>
              <span>{meetings.length} upcoming</span>
            </div>
            <div className="meetings-list">
              {meetings.map((meeting) => (
                <article className="meeting-row" key={meeting.id}>
                  <span className="meeting-icon">
                    <Icon name="calendar" size={19} />
                  </span>
                  <div className="meeting-mentor">
                    <small>Mentorship meeting</small>
                    <strong>{meeting.mentor}</strong>
                  </div>
                  <div className="meeting-date">
                    <strong>{meeting.date}</strong>
                    <small>
                      <Icon name="clock" size={13} />
                      {meeting.time} · {availability.timezone}
                    </small>
                  </div>
                  <span
                    className={`meeting-status ${meeting.status.toLowerCase()}`}
                  >
                    {meeting.status === "Confirmed" && (
                      <Icon name="check" size={13} />
                    )}
                    {meeting.status}
                  </span>
                </article>
              ))}
            </div>
          </section>
        )}
        <div className="section-label">
          <h2>Recent connections</h2>
          <span>2 people</span>
        </div>
        {recentConnections.length ? (
          <div className="match-grid">
            {recentConnections.map((mentor, index) => (
              <section className="match-card" key={mentor.name}>
                <div className="online-wrap">
                  <Avatar initials={mentor.initials} color={mentor.color} />
                  <i className={index ? "offline" : ""} />
                </div>
                <div className="match-card-title">
                  <h3>{mentor.name}</h3>
                  <p>{mentor.role}</p>
                </div>
                <p className="last-message">
                  {index
                    ? "You’re connected. Say hello and start a conversation."
                    : "That resource you shared was very helpful—thank you!"}
                </p>
                <div>
                  <span className="tag">{index ? "New match" : "2h ago"}</span>
                  <button
                    onClick={() => navigate("conversation")}
                    aria-label={`Message ${mentor.name}`}
                  >
                    <Icon name="arrow" size={18} />
                  </button>
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span>
              <Icon name="matches" size={28} />
            </span>
            <h2>No matches yet</h2>
            <p>
              When both sides agree, your mentorship connections will appear
              here.
            </p>
          </div>
        )}
      </div>
      {role === "student" && scheduleOpen && (
        <div
          className="schedule-overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setScheduleOpen(false)
          }}
        >
          <section
            className="schedule-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="schedule-title"
          >
            <header className="schedule-head">
              <div>
                <span className="eyebrow">Active mentorship</span>
                <h2 id="schedule-title">Schedule with Maya</h2>
                <p>Choose from your mentor’s available meeting times.</p>
              </div>
              <button
                className="modal-close"
                onClick={() => setScheduleOpen(false)}
                aria-label="Close scheduling"
              >
                <Icon name="close" size={20} />
              </button>
            </header>
            {meetingBooked ? (
              <div className="schedule-success">
                <span>
                  <Icon name="check" size={25} />
                </span>
                <h3>Meeting requested</h3>
                <p>
                  {selectedDay} at {selectedTime} · {availability.timezone}
                </p>
                <small>
                  Maya will receive your request and confirm the meeting.
                </small>
                <Button onClick={() => setScheduleOpen(false)}>Done</Button>
              </div>
            ) : availability.days.length ? (
              <div className="schedule-body">
                <div className="mentor-availability">
                  <Avatar initials="MC" />
                  <div>
                    <strong>Dr. Maya Chen’s availability</strong>
                    <p>
                      {availability.days.join(", ")} · {availability.startTime}–
                      {availability.endTime}
                    </p>
                    <small>{availability.timezone}</small>
                  </div>
                  <span>
                    <Icon name="check" size={14} /> Mentor schedule
                  </span>
                </div>
                <fieldset className="schedule-options">
                  <legend>Choose a day</legend>
                  <div className="schedule-days">
                    {availability.days.map((day) => (
                      <button
                        type="button"
                        className={selectedDay === day ? "selected" : ""}
                        aria-pressed={selectedDay === day}
                        onClick={() => setSelectedDay(day)}
                        key={day}
                      >
                        <small>Available</small>
                        <strong>{day}</strong>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="schedule-options">
                  <legend>Choose a time</legend>
                  <div className="schedule-times">
                    {timeSlots.map((time) => (
                      <button
                        type="button"
                        className={selectedTime === time ? "selected" : ""}
                        aria-pressed={selectedTime === time}
                        onClick={() => setSelectedTime(time)}
                        key={time}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div className="schedule-footer">
                  <p>
                    <Icon name="clock" size={16} />
                    45-minute mentorship meeting
                  </p>
                  <Button icon="calendar" onClick={requestMeeting}>
                    Request meeting
                  </Button>
                </div>
              </div>
            ) : (
              <div className="schedule-empty">
                <span>
                  <Icon name="calendar" size={25} />
                </span>
                <h3>No availability yet</h3>
                <p>Your mentor has not shared any meeting times.</p>
                <Button
                  variant="secondary"
                  onClick={() => setScheduleOpen(false)}
                >
                  Close
                </Button>
              </div>
            )}
          </section>
        </div>
      )}
    </AppShell>
  )
}

function Conversation({
  navigate,
  role,
}: {
  navigate: (screen: Screen) => void
  role: "student" | "mentor"
}) {
  const [thread, setThread] = useState(messages)
  const [draft, setDraft] = useState("")
  const send = (event: FormEvent) => {
    event.preventDefault()
    if (!draft.trim()) return
    setThread((items) => [
      ...items,
      { from: "me", text: draft.trim(), time: "Now" },
    ])
    setDraft("")
  }
  return (
    <AppShell screen="conversation" navigate={navigate} role={role}>
      <div className="conversation-page">
        <header className="conversation-head">
          <button className="back-link" onClick={() => navigate("matches")}>
            <Icon name="back" size={19} />
            <span className="desktop-only">Matches</span>
          </button>
          <div className="conversation-person">
            <div className="online-wrap">
              <Avatar initials={role === "student" ? "MC" : "AR"} />
              <i />
            </div>
            <span>
              <strong>
                {role === "student" ? "Dr. Maya Chen" : "Alex Rivera"}
              </strong>
              <small>
                Online · {role === "student" ? "Your mentor" : "Your student"}
              </small>
            </span>
          </div>
          <Button variant="secondary" icon="calendar">
            Schedule
          </Button>
        </header>
        <div className="conversation-body">
          <div className="date-divider">
            <span>Today</span>
          </div>
          {thread.length ? (
            thread.map((message, index) => (
              <div
                className={`message-row ${message.from === "me" ? "mine" : ""}`}
                key={`${message.time}-${index}`}
              >
                {message.from === "mentor" && (
                  <Avatar initials={role === "student" ? "MC" : "AR"} />
                )}
                <div className="message-wrap">
                  <div className="message-bubble">{message.text}</div>
                  <small>{message.time}</small>
                </div>
              </div>
            ))
          ) : (
            <div className="chat-empty">
              <span>
                <Icon name="message" size={25} />
              </span>
              <h3>Start the conversation</h3>
              <p>
                Introduce yourself and share what you’d like to discuss in your
                first meeting.
              </p>
            </div>
          )}
        </div>
        <form className="composer" onSubmit={send}>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write a message..."
            aria-label="Message"
          />
          <button type="submit" aria-label="Send message">
            <Icon name="send" size={20} />
          </button>
        </form>
      </div>
    </AppShell>
  )
}

function PrototypeFlow() {
  const [screen, setScreen] = useState<Screen>("signup")
  const [role, setRole] = useState<"student" | "mentor">("student")
  const [universityEmail, setUniversityEmail] = useState("alex@csun.edu")
  const [selectedMentorIndex, setSelectedMentorIndex] = useState(0)
  const [discoverIndex, setDiscoverIndex] = useState(0)
  const [discoverDecision, setDiscoverDecision] = useState<"left" | "right" | null>(null)
  const [mentorTab, setMentorTab] = useState<MentorProfileTab>("overview")
  const [mentorMode, setMentorMode] = useState<AIStateMode>("default")
  const [selectedStudentIndex, setSelectedStudentIndex] = useState(0)
  const [interests, setInterests] = useState<Interest[]>([
    {
      id: 101,
      mentor: "Dr. Priya Shah",
      department: "Computer Science · Human-centered AI",
      reason:
        "“making cloud systems more reliable” ↔ “fault-tolerant distributed infrastructure” (Reliability engineering)",
      status: "Accepted",
    },
    {
      id: 102,
      mentor: "Prof. Daniel Kim",
      department: "Information Systems · Cloud infrastructure",
      reason:
        "“deploying reliable backend APIs” ↔ “scalable distributed service telemetry” (Distributed systems)",
      status: "Waiting",
    },
    {
      id: 103,
      mentor: "Dr. Lena Ortiz",
      department: "Engineering · Cybersecurity",
      reason:
        "“investigate security incidents” ↔ “automated threat telemetry” (Cloud security & resilience)",
      status: "Declined",
    },
    {
      id: 104,
      mentor: "Prof. Ryan Cole",
      department: "Data Science · Civic technology",
      reason:
        "“public services reliability” ↔ “applied civic data pipelines” (Civic technology)",
      status: "Expired",
    },
  ])
  const [availability, setAvailability] = useState<Availability>({
    days: ["Monday", "Wednesday", "Thursday"],
    startTime: "5:00 PM",
    endTime: "8:00 PM",
    timezone: "Pacific Time (PT)",
  })
  const [meetings, setMeetings] = useState<Meeting[]>([
    {
      id: 1,
      mentor: "Dr. Maya Chen",
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString(
        "en-US",
        {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        },
      ),
      time: "3:00 PM",
      status: "Confirmed",
    },
  ])
  const join = (selectedRole: "student" | "mentor") => {
    setRole(selectedRole)
    setScreen("profile")
  }
  const activeInterestCount = interests.filter(
    (interest) => interest.status === "Waiting",
  ).length
  if (screen === "signup")
    return (
      <Signup
        navigate={setScreen}
        onEmailSubmitted={(email) => {
          setUniversityEmail(email)
          setScreen("verify")
        }}
      />
    )
  if (screen === "signin")
    return (
      <SignIn navigate={setScreen} onSignIn={() => setScreen("discover")} />
    )
  if (screen === "verify")
    return <VerificationPending email={universityEmail} navigate={setScreen} />
  if (screen === "role") return <RoleSelect onJoin={join} />
  if (screen === "profile")
    return role === "mentor" ? (
      <MentorProfileBuilder navigate={setScreen} />
    ) : (
      <ProfileBuilder navigate={setScreen} />
    )
  if (screen === "discover")
    return (
      <Discover
        navigate={setScreen}
        interestCount={activeInterestCount}
        index={discoverIndex}
        setIndex={setDiscoverIndex}
        lastDecision={discoverDecision}
        setLastDecision={setDiscoverDecision}
        onSelectMentor={(mentorIndex, tab, mode) => {
          setSelectedMentorIndex(mentorIndex)
          setMentorTab(tab)
          setMentorMode(mode)
        }}
        onInterest={(mentor) => {
          if (interests.some((interest) => interest.mentor === mentor.name && (interest.status === "Waiting" || interest.status === "Accepted"))) return false
          // Marcus has already expressed interest in this local demo.
          const mutualMatch = mentor.name === "Marcus Johnson"
          setInterests((current) => [
            ...current,
            {
              id: Date.now(),
              mentor: mentor.name,
              department: `${mentor.role} · ${mentor.company}`,
              reason: `“${mentor.studentPhrase}” ↔ “${mentor.mentorPhrase}” (${mentor.concept})`,
              status: mutualMatch ? "Accepted" : "Waiting",
            },
          ])
          return mutualMatch
        }}
        onUndo={(mentor) =>
          setInterests((current) => {
            const lastWaitingIndex = current
              .map((interest) => interest.mentor === mentor.name && (interest.status === "Waiting" || interest.status === "Accepted"))
              .lastIndexOf(true)
            return current.filter((_, index) => index !== lastWaitingIndex)
          })
        }
      />
    )
  if (screen === "mentor")
    return (
      <MentorDetail
        navigate={setScreen}
        mentorIndex={selectedMentorIndex}
        initialTab={mentorTab}
        initialMode={mentorMode}
      />
    )
  if (screen === "interests")
    return (
      <MyInterests
        navigate={setScreen}
        interests={interests}
        onWithdraw={(id) =>
          setInterests((current) =>
            current.filter((interest) => interest.id !== id),
          )
        }
      />
    )
  if (screen === "student-profile")
    return <StudentProfile navigate={setScreen} />
  if (screen === "requests")
    return (
      <Requests
        navigate={setScreen}
        onSelectStudent={setSelectedStudentIndex}
      />
    )
  if (screen === "student-detail")
    return (
      <StudentDetail
        navigate={setScreen}
        studentIndex={selectedStudentIndex}
        onSelectStudent={setSelectedStudentIndex}
      />
    )
  if (screen === "requirements")
    return (
      <Requirements
        navigate={setScreen}
        availability={availability}
        setAvailability={setAvailability}
      />
    )
  if (screen === "matches")
    return (
      <Matches
        navigate={setScreen}
        availability={availability}
        meetings={meetings}
        onScheduleMeeting={(meeting) =>
          setMeetings((current) => [...current, meeting])
        }
        role={role}
      />
    )
  if (screen === "how-matching-works")
    return <HowMatchingWorks navigate={setScreen} role={role} />
  return <Conversation navigate={setScreen} role={role} />
}

function HowMatchingWorks({
  navigate,
  role,
}: {
  navigate: (screen: Screen) => void
  role: "student" | "mentor"
}) {
  const [previewMode, setPreviewMode] = useState<AIStateMode>("default")
  return (
    <AppShell screen="how-matching-works" navigate={navigate} role={role}>
      <div className="page medium">
        <button
          className="back-link"
          onClick={() => navigate(role === "student" ? "discover" : "requests")}
        >
          <Icon name="back" size={19} /> Back to{" "}
          {role === "student" ? "discover" : "review queue"}
        </button>
        <PageHeading
          eyebrow="Explainable AI & privacy"
          title="How matching works"
          copy="Our recommendation engine maps meaning between student goals and mentor research—and opens a connection only when both sides agree."
        />
        <AIStateBar
          label="Preview matching intelligence state"
          mode={previewMode}
          onChange={setPreviewMode}
        />
        {previewMode === "loading" ? (
          <div
            className="list-skeleton"
            aria-label="Loading matching documentation"
          >
            {[1, 2, 3].map((item) => (
              <div key={item}>
                <i />
                <span />
                <strong />
              </div>
            ))}
          </div>
        ) : (
          <div className="how-matching-grid">
            <section className="content-card">
              <span className="eyebrow">1 · Semantic understanding</span>
              <h2>Why we match on meaning, not keywords</h2>
              <p>
                Instead of requiring students to know exact academic jargon, our
                embedding model links a student’s natural-language goals to the
                concepts in a mentor’s publications and research statement.
              </p>
              <SemanticMatchExplanation
                studentPhrase="making cloud systems more reliable for public services"
                mentorPhrase="fault-tolerant distributed infrastructure for civic platforms"
                concept="Reliability engineering"
                confidence={previewMode === "low-confidence" ? "low" : "high"}
                mode={previewMode}
                showFeedback={false}
              />
            </section>
            <div className="profile-detail-grid">
              <section className="content-card">
                <span className="eyebrow">2 · What data is used</span>
                <h2>Signals that power your score</h2>
                <ul className="privacy-list">
                  <li>
                    <Icon name="check" size={16} />
                    <span>
                      <strong>Semantic goal overlap (65%):</strong> Your written
                      goals and a mentor’s approved research summary.
                    </span>
                  </li>
                  <li>
                    <Icon name="check" size={16} />
                    <span>
                      <strong>Coursework & skill readiness (20%):</strong>{" "}
                      Classes and technical foundations you’ve completed.
                    </span>
                  </li>
                  <li>
                    <Icon name="check" size={16} />
                    <span>
                      <strong>Availability & cadence (15%):</strong> Shared
                      days, time zone, and preferred meeting frequency.
                    </span>
                  </li>
                </ul>
              </section>
              <section className="content-card">
                <span className="eyebrow">3 · What is never used</span>
                <h2>Strict privacy boundaries</h2>
                <ul className="privacy-list">
                  <li>
                    <Icon name="close" size={16} />
                    <span>
                      <strong>No GPA or transcript scraping:</strong> Grades are
                      never collected or factored into ranking.
                    </span>
                  </li>
                  <li>
                    <Icon name="close" size={16} />
                    <span>
                      <strong>No private chat training:</strong> Direct messages
                      are never used to train or re-rank recommendations.
                    </span>
                  </li>
                  <li>
                    <Icon name="close" size={16} />
                    <span>
                      <strong>No demographic or social profiling:</strong>{" "}
                      External social accounts are never scored.
                    </span>
                  </li>
                </ul>
              </section>
            </div>
            <section className="content-card mutual-opt-in-card">
              <div className="mutual-opt-in-head">
                <span className="role-icon">
                  <Icon name="matches" />
                </span>
                <div>
                  <span className="eyebrow">4 · Double opt-in consent</span>
                  <h2>A connection opens only when both sides agree</h2>
                  <p>
                    Swiping right never exposes your email or opens a chat
                    automatically. A student uses one of 5 active interest
                    slots, and a conversation thread is created only after the
                    mentor explicitly accepts the request.
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </AppShell>
  )
}


export default function Prototype() {
  return <>
    <aside className="prototype-notice" aria-label="Prototype notice">
      <strong>Interactive prototype</strong> · Sample data only. Accounts, email verification,
      AI recommendations, and messages are simulated. Changes reset on refresh.
      Use fictional information and a sample password. <a href="/">Back to project status</a>
    </aside>
    <PrototypeFlow />
  </>
}
