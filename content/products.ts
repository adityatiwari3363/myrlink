export type Product = {
  slug: string;
  label: string;
  short: string;
  title: string;
  description: string;
  intro: string;
  icon: "phone" | "camera" | "code" | "invoice";
  number: string;
  features: [string, string][];
  specs: [string, string][];
  steps: [string, string][];
  faqs: [string, string][];
  TODO_verifiedSpecs: string | null;
  TODO_supportTerms: string | null;
};
export const products: Product[] = [
  {
    slug: "ip-pbx",
    label: "MYRLINK",
    short: "Conversations, connected.",
    title: "A better connection. Every conversation.",
    description:
      "Plan a business IP-PBX phone system with call routing, extension management and deployment options tailored to your workplace. Request a scoped consultation.",
    intro:
      "Bring your people, locations and customer conversations together with a phone system planned around your business.",
    icon: "phone",
    number: "01",
    features: [
      [
        "Intelligent call routing",
        "Plan IVR menus, queues, ring groups and forwarding so calls reach the right person.",
      ],
      [
        "Work beyond the desk",
        "Explore desk phones, softphones and mobile clients, subject to platform compatibility.",
      ],
      [
        "A clearer view of calls",
        "Discuss call detail records, reporting, recordings and voicemail-to-email with your retention requirements.",
      ],
      [
        "Connected workflows",
        "Scope CRM integration, click-to-call and conferencing against your existing applications.",
      ],
      [
        "Your deployment model",
        "Compare on-premise control, cloud operation and hybrid connectivity.",
      ],
      [
        "Security by design",
        "Specify TLS/SRTP support, restricted administration, firewall rules and brute-force protection for the selected system.",
      ],
    ],
    specs: [
      ["Deployment", "On-premise, cloud or hybrid — subject to scope"],
      ["Trunk connectivity", "SIP; PRI or GSM through compatible gateways"],
      [
        "Devices and codecs",
        "Confirm supported handsets and codecs during discovery",
      ],
      [
        "Concurrent calls / extensions",
        "Sized after call-volume and growth assessment",
      ],
      [
        "Network and bandwidth",
        "VLANs, QoS, latency and uplink capacity assessed before installation",
      ],
      [
        "Backup and availability",
        "Recovery objectives, redundancy and restore testing defined in the proposal",
      ],
      [
        "Warranty, AMC and response times",
        "Agreed in writing for the selected platform",
      ],
    ],
    steps: [
      [
        "Understand your calls",
        "Map users, locations, peak call volumes and existing carrier contracts.",
      ],
      [
        "Design the system",
        "Agree routing, device compatibility, connectivity and security controls.",
      ],
      [
        "Install and validate",
        "Configure trunks, test call flows and document backup and recovery.",
      ],
      [
        "Support your team",
        "Hand over administration guides and agree training and maintenance.",
      ],
    ],
    faqs: [
      [
        "What is an IP-PBX?",
        "An IP-PBX routes calls over an IP network between extensions and through a telephone carrier. It replaces or extends traditional PBX wiring with network connectivity.",
      ],
      [
        "Can we keep our numbers?",
        "Number portability depends on your carrier, location and contract. Confirm eligibility before committing to migration.",
      ],
      [
        "Can remote staff use it?",
        "Compatible softphones or managed remote connections may support distributed staff; security and carrier restrictions must be assessed.",
      ],
      [
        "Does it support call recording?",
        "Recording depends on the platform, storage and local consent requirements. Scope access, retention and notices before enabling it.",
      ],
      [
        "Which handsets work?",
        "Compatibility must be checked against the selected platform and firmware. We do not publish an unverified device list.",
      ],
      [
        "What happens during an outage?",
        "Power backup, carrier failover and recovery procedures should be designed to your requirements; no uptime commitment is assumed.",
      ],
      [
        "How is it different from traditional PBX?",
        "IP-PBX uses IP networking and can offer software integrations and flexible endpoints. Traditional PBX commonly relies on dedicated telephone infrastructure.",
      ],
      [
        "How much does it cost?",
        "A quote depends on extensions, concurrent calls, licensing, gateways, installation and support. Request a scoped estimate.",
      ],
    ],
    TODO_verifiedSpecs: null,
    TODO_supportTerms: null,
  },
  {
    slug: "ip-cctv",
    label: "IP surveillance",
    short: "See the bigger picture.",
    title: "Clarity where it matters most.",
    description:
      "Plan an IP CCTV system around your site, with camera placement, recording storage and controlled remote access. Discuss your surveillance requirements.",
    intro:
      "From camera placement to recording retention, build a clearer picture of your site with a considered IP surveillance plan.",
    icon: "camera",
    number: "02",
    features: [
      [
        "The right view",
        "Compare dome, bullet and PTZ cameras against coverage, lighting and mounting requirements.",
      ],
      [
        "Useful detail",
        "Assess 2MP, 4MP or 8MP imaging, lens choice, IR range and WDR using site conditions.",
      ],
      [
        "Recording that fits",
        "Size NVR/VMS channels, bitrate, storage and retention before buying hardware.",
      ],
      [
        "A reliable network",
        "Plan Cat6 runs, PoE power budgets, switch capacity and segmented camera networks.",
      ],
      [
        "Controlled remote access",
        "Define who can view live and recorded footage, with managed access and strong credentials.",
      ],
      [
        "Purposeful detection",
        "Evaluate motion, person/vehicle detection and line-crossing only on compatible models.",
      ],
    ],
    specs: [
      [
        "Camera models and ratings",
        "Lens, IR, IP66/IK10 and other ratings require model-specific verification",
      ],
      [
        "Specialist analytics",
        "Face recognition, thermal and ANPR are not confirmed offerings",
      ],
      [
        "NVR/VMS",
        "Channel count, RAID and H.265/H.265+ support depend on selected hardware",
      ],
      [
        "Interoperability",
        "Verify ONVIF profiles and firmware compatibility per device",
      ],
      [
        "Integrations",
        "Access control and alarms require compatibility assessment",
      ],
      [
        "Cybersecurity",
        "Unique passwords, limited roles, firmware maintenance and encryption where supported",
      ],
      [
        "Warranty / AMC",
        "Model-specific warranty and agreed maintenance terms",
      ],
    ],
    steps: [
      [
        "Survey the site",
        "Map entrances, blind spots, lighting, privacy areas and cable routes.",
      ],
      [
        "Plan coverage and retention",
        "Agree camera fields of view, recording schedules and storage assumptions.",
      ],
      [
        "Install and commission",
        "Test image quality, timestamps, playback, role permissions and network access.",
      ],
      [
        "Document and maintain",
        "Provide an asset list and agree firmware updates and retention reviews.",
      ],
    ],
    faqs: [
      [
        "How does IP CCTV differ from analog?",
        "IP cameras send digital video over a network. Analog systems generally use dedicated video cabling to a recorder; existing installations may influence migration choices.",
      ],
      [
        "How long can footage be retained?",
        "Retention depends on bitrate, camera count, recording schedule and usable storage. Our planning table shows estimates rather than guaranteed capacity.",
      ],
      [
        "Can I view cameras remotely?",
        "Remote viewing depends on the selected recorder and network design. Avoid exposing camera administration directly to the internet.",
      ],
      [
        "Is cloud recording required?",
        "No. Local recording may be suitable; cloud or hybrid storage depends on supported hardware, connectivity and your privacy requirements.",
      ],
      [
        "Which sites can be assessed?",
        "Offices, retail spaces, factories, schools and homes have different coverage and privacy needs. Confirm service coverage during your enquiry.",
      ],
      [
        "Is installation included?",
        "Survey, cabling, mounting, configuration and commissioning are itemized in the proposal.",
      ],
    ],
    TODO_verifiedSpecs: null,
    TODO_supportTerms: null,
  },
  {
    slug: "custom-software",
    label: "Custom software",
    short: "Built around your business.",
    title: "Your workflow. Your software.",
    description:
      "Scope custom web apps, business software and integrations around your workflows, with a clear discovery, development and handover process. Start a conversation.",
    intro:
      "Move beyond workarounds with software shaped around the people and processes that make your business work.",
    icon: "code",
    number: "03",
    features: [
      [
        "Web and mobile applications",
        "Define the user journeys and platforms your team and customers actually need.",
      ],
      [
        "Business operations",
        "Scope ERP, CRM, dashboards and internal tools around your sources of truth.",
      ],
      [
        "Integrations and APIs",
        "Connect approved services with documented contracts and least-privilege access.",
      ],
      [
        "Workflow automation",
        "Identify repetitive tasks and agree measurable acceptance criteria before implementation.",
      ],
      [
        "Security and privacy",
        "Include access controls, input validation, data minimization and dependency review in the delivery plan.",
      ],
      [
        "A maintainable handover",
        "Agree source access, documentation, deployment ownership and ongoing support in the contract.",
      ],
    ],
    specs: [
      [
        "Technology selection",
        "Chosen after discovery; this website uses Next.js and TypeScript",
      ],
      [
        "Engagement",
        "Fixed scope, time and materials or dedicated capacity — subject to agreement",
      ],
      ["Timeline", "Estimated after requirements and integration discovery"],
      ["Code ownership / IP", "Defined explicitly in the signed contract"],
      [
        "Support and SLA",
        "Coverage, response times and maintenance scope agreed in writing",
      ],
      [
        "Portfolio and references",
        "Verified case studies and testimonials pending; none are invented",
      ],
    ],
    steps: [
      [
        "Discover",
        "Understand the workflow, users, data and business constraints.",
      ],
      [
        "Design",
        "Agree requirements, interface prototypes and acceptance criteria.",
      ],
      [
        "Build and test",
        "Deliver in reviewable increments with functional and security checks.",
      ],
      [
        "Launch and maintain",
        "Document deployment, handover, monitoring and the agreed maintenance scope.",
      ],
    ],
    faqs: [
      [
        "Can you integrate with our existing tools?",
        "Integration feasibility depends on available APIs, licenses, security requirements and access to test environments.",
      ],
      [
        "How is a project estimated?",
        "Discovery identifies scope, dependencies and uncertainty. An estimate follows with assumptions and exclusions.",
      ],
      [
        "Will we own the source code?",
        "Ownership, third-party licenses and handover rights must be specified in the contract.",
      ],
      [
        "Can we start with a small version?",
        "A focused initial release can validate the core workflow before expanding the scope.",
      ],
      [
        "Do you handle maintenance?",
        "Maintenance, hosting responsibility and support availability are defined in the proposal.",
      ],
    ],
    TODO_verifiedSpecs: null,
    TODO_supportTerms: null,
  },
  {
    slug: "invoicing-system",
    label: "Invoicing system",
    short: "Less admin. More momentum.",
    title: "Make room for the work you love.",
    description:
      "Explore the MYRLINK invoicing system under development, with planned multi-tenant workspaces, billing workflows and Saudi ZATCA Phase 2 integration.",
    intro:
      "We’re building an invoicing system for teams that manage multiple companies. Explore the planned workspaces, billing workflows and connection to Saudi Arabia’s FATOORA platform.",
    icon: "invoice",
    number: "04",
    features: [
      [
        "Invoices and quotes",
        "Planned: create quotes and invoices with configurable tax details; compliance is subject to jurisdiction and review.",
      ],
      [
        "Recurring invoices",
        "Planned: reusable billing schedules for recurring work.",
      ],
      [
        "Payment tracking",
        "Planned: track outstanding invoices and recorded payments.",
      ],
      [
        "Reports",
        "Planned: clear views of invoicing activity and receivables.",
      ],
      [
        "PDF and email",
        "Planned: generate documents and send invoices through an approved provider.",
      ],
      [
        "Multi-tenant workspaces",
        "Planned: give each company its own workspace, with separate invoice records, customers, tax settings and team permissions. Integration endpoints are under consideration.",
      ],
    ],
    specs: [
      ["Availability", "Under development — no release date committed"],
      ["Pricing", "Not announced; no purchase is collected on this website"],
      [
        "Roadmap",
        "Discovery → core invoice workflows → controlled testing → release review",
      ],
      [
        "Screenshots",
        "Concept illustration only; no released product screenshots available",
      ],
      [
        "Tax readiness",
        "ZATCA Phase 2 integration is planned. Verification is pending, including invoice validation, FATOORA onboarding and end-to-end submission testing.",
      ],
      [
        "Production readiness",
        "Release criteria include tenant-isolation and access-control testing, invoice audit trails, backup and restore testing, and operational monitoring.",
      ],
    ],
    steps: [
      [
        "Understand the need",
        "Collect workflow requirements and accounting constraints.",
      ],
      ["Build the essentials", "Develop core quoting and invoicing flows."],
      [
        "Validate carefully",
        "Test calculations, access controls and document output.",
      ],
      [
        "Review for release",
        "Confirm availability, pricing and support before launch.",
      ],
    ],
    faqs: [
      [
        "Can I use the system today?",
        "The system is under development. Registration of interest is not access, a reservation or a purchase.",
      ],
      [
        "What will it cost?",
        "Pricing and commercial terms have not been announced.",
      ],
      [
        "Is the invoicing system ZATCA verified?",
        "Verification is pending. The planned integration will need testing against ZATCA’s invoice requirements and FATOORA clearance and reporting workflows before production use.",
      ],
      [
        "Where does Buy Now lead?",
        "When an approved invoicing application URL is configured, the link opens that separate application. This marketing site never processes payments.",
      ],
      [
        "Can I request a feature?",
        "Use the enquiry form to describe your invoicing workflow. Please do not include financial records or sensitive customer information.",
      ],
    ],
    TODO_verifiedSpecs: null,
    TODO_supportTerms: null,
  },
];
