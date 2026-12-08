'use strict';

// All evidence is fictional and evaluated locally in the browser.
function evidenceQuestion(table, prompt, choices, answer, explanation) {
  return { table, ...question(prompt, choices, answer, explanation) };
}

const advancedModules = [
  { number: 3, hours: 8, title: 'Network Service Exploitation', route: 'service-defense',
    lesson: 'Investigate network service abuse', refs: ['smb', 'segmentation', 'audit'],
    objective: 'Connect suspicious service access with process and network evidence, then choose a scoped control.',
    example: 'Northstar inherited a file server and a transfer appliance. The security team compares the inventory, service settings, and an endpoint alert before changing any access rules.',
    terms: [
      ['From reconnaissance to post-exploitation', 'Reconnaissance looks for reachable systems. Enumeration identifies specific services and accounts. Exploitation abuses a weakness. Shell activity can allow commands to run, and post-exploitation refers to activity after access. Treat each step as a separate claim requiring evidence.'],
      ['Reverse and bind shells', 'A reverse shell initiates a connection from the affected system to another endpoint. A bind shell waits for an incoming connection. A shell can be interactive or run commands without a usable terminal. Session stabilization means making an existing shell easier to interact with. Defenders can examine process lineage, terminal allocation, and connection direction.'],
      ['Service configuration', 'Server Message Block (SMB) permissions, anonymous File Transfer Protocol (FTP) access, and Secure Shell (SSH) authentication settings each control a different access path. Verify ownership, who needs access, and which network segments should reach it.']
    ],
    hint: 'Compare each setting with its stated business purpose. Use the socket direction and process tree together for shell-like activity.',
    lab: [
      evidenceQuestion([['Record', 'Prepared observation'], ['S1', 'SMB Designs share permits guest writes; policy allows designers only'], ['S2', 'FTP accepts anonymous reads; approved public files only'], ['S3', 'SSH accepts passwords; access restricted to the admin segment']], 'Which confirmed policy exception should you remediate first?', ['Disable all file transfers', 'Remove guest write access from the Designs share', 'Assume SSH was compromised'], 1, 'S1 documents a specific policy violation. Review share and file permissions together, then verify designer access still works.'),
      evidenceQuestion([['Record', 'Prepared observation'], ['S4', 'Web service spawns a command interpreter without an interactive terminal'], ['S5', 'The same process opens an outbound connection to an unapproved endpoint']], 'Which hypothesis best fits S4 and S5?', ['A reverse-shell-like connection merits investigation', 'The host is confirmed to be listening for a bind shell', 'Interactive administrator access is proven'], 0, 'The outbound direction and interpreter lineage support the reverse-shell hypothesis. Preserve the process and network records for confirmation.'),
      question('What would reduce weak SSH credential exposure on the admin segment?', ['Rename the server', 'Remove the admin network boundary', 'Restrict to approved strong authentication and audit sign-ins'], 2, 'Strong authentication, network restrictions, and logging address different parts of the exposure.')
    ],
    quiz: [
      question('Which shell pattern waits for an inbound connection?', ['Bind shell', 'Reverse shell', 'Every non-interactive shell'], 0, 'A bind shell listens for an incoming connection.'),
      question('What does anonymous FTP access establish?', ['All files are editable', 'Some access can occur without an individual user account', 'Every stored file is public'], 1, 'Permissions and directory scope determine what an anonymous session can do.'),
      question('What supports a claim that a service actually launched a shell?', ['An old banner alone', 'A share name alone', 'Correlated process and connection evidence'], 2, 'Process lineage and socket activity are stronger evidence than an exposed port.')
    ],
    takeaway: 'Prioritize verified policy violations and distinguish exposed services from proven execution.'
  },
  { number: 4, hours: 8, title: 'Credential Attacks & Abuse', route: 'credential-defense',
    lesson: 'Investigate suspicious authentication', refs: ['logon', 'password-policy', 'privileged'],
    objective: 'Determine what prepared authentication records show and recommend controls for weak or reused credentials.',
    example: 'Northstar’s help desk sees failures across several accounts followed by a successful network logon from a workstation that rarely administers servers.',
    terms: [
      ['Authentication mechanisms', 'Kerberos uses tickets. NT LAN Manager (NTLM) uses challenge-response. Multi-factor authentication (MFA) asks for more than one type of proof where the authentication method supports it.'],
      ['Credential attack patterns', 'Repeated failures on one account can suggest guessing. Failures distributed across many accounts can suggest password spraying. Credential stuffing involves reuse of known username and password pairs. These labels are hypotheses until corroborated.'],
      ['NTLM exposure and pass-the-hash', 'A captured NTLM challenge-response and an NT password hash are different artifacts. Pass-the-hash refers to authentication abuse using a stolen password hash. An NTLM logon alone does not show which type of credential material was used.'],
      ['Password policy', 'Review policy for weak or common passwords, reuse across systems, access limits, and stronger authentication. Local administrative accounts also need unique credentials.']
    ],
    hint: 'Account, source, target, protocol, and time are stronger together than any one field.',
    lab: [
      evidenceQuestion([['Record', 'Prepared observation'], ['A1', 'Several different users fail from one workstation close together'], ['A2', 'A service account succeeds via NTLM from the same workstation'], ['A3', 'Inventory says the account normally signs in from a management host']], 'Which action best tests your suspicion?', ['Treat A2 as proof of pass-the-hash', 'Ignore the failures because a logon succeeded', 'Correlate target logon and source endpoint records with the account’s baseline'], 2, 'The pattern is suspicious. Additional evidence is needed to distinguish legitimate use, stolen passwords, and hash-based abuse.'),
      question('What distinction belongs in a report on an NTLM exchange?', ['Challenge-response and password hash are distinct', 'Every NTLM response contains the plaintext password', 'NTLM and Kerberos tickets are identical'], 0, 'Be precise about what the record contains and what it can establish.'),
      question('Which control reduces the blast radius of reused local admin credentials?', ['Give every machine the same emergency password', 'Use unique, managed local administrator credentials', 'Allow privileged logons from every workstation'], 1, 'Unique credentials reduce the chance that one credential grants access to multiple endpoints.')
    ],
    quiz: [
      question('What can failures spread across many accounts suggest?', ['A missing DNS record only', 'Possible password spraying', 'Confirmed hash theft'], 1, 'It is a pattern to investigate, not a definitive diagnosis.'),
      question('What helps reduce the risk of a common password being usable?', ['Enforce a blocklist and use stronger authentication where supported', 'Record passwords in clear text', 'Reuse one password across hosts'], 0, 'Blocking known weak choices and strengthening sign-in are complementary controls.'),
      question('What does one unexpected NTLM network logon prove?', ['The user was physically present', 'A specific attack was used', 'A logon was recorded; the abuse method requires more evidence'], 2, 'Separate the event observation from conclusions about how it occurred.')
    ],
    takeaway: 'Describe the authentication anomaly, compare it with expected use, and request evidence that could distinguish the causes.'
  },
  { number: 5, hours: 8, title: 'Windows Privilege Escalation', route: 'windows-privileges',
    lesson: 'Audit Windows privilege boundaries', refs: ['privileged', 'logon', 'special-logon'],
    objective: 'Identify a risky Windows service permission and verify whether elevated access actually occurred.',
    example: 'Northstar reviews a saved inventory for a Windows utility host after an alert reports an unexpected elevated session.',
    terms: [
      ['Windows privileges', 'An access token represents a security context with user identity, group memberships, and privileges. User Account Control (UAC) helps separate ordinary and elevated administrative activity. Local administrator membership does not automatically establish which individual process was elevated.'],
      ['Service permissions', 'Compare a service’s identity, the permissions on its configuration and files, and who can start or modify it. A highly privileged service whose files are writable by standard users crosses a trust boundary.'],
      ['Privilege verification', 'Event 4624 records a successful logon. Event 4672 records special privileges assigned to a logon. Correlate the same host and logon identifier, then inspect process or administrative audit evidence before claiming a privileged action.']
    ],
    hint: 'A privileged service is expected in some cases. The important question is who can change what it relies on.',
    lab: [
      evidenceQuestion([['Saved service record','Identity','Write access to service files'], ['W1 · Job Monitor','LocalSystem','Standard users'], ['W2 · Print Helper','Dedicated service identity','Administrators only']], 'Which row presents the clearer privilege-boundary risk?', ['W1', 'W2', 'Both rows show the same permissions'], 0, 'W1 combines a highly privileged identity with files writable by standard users. Validate the effective rights and remove unnecessary write access.'),
      evidenceQuestion([['Log','Observed information'], ['4624','UTIL-01 · logon ID 0x341 · operator01'], ['4672','UTIL-01 · logon ID 0x341 · special privileges assigned']], 'What conclusion is supported?', ['A Domain Admin group change is proven', 'Special privileges were assigned to the correlated logon', 'Every process on the host ran as administrator'], 1, 'The matched records show privileges assigned to that session. Process or directory audit records are needed for further claims.'),
      question('How should Northstar verify the service repair?', ['Hide the service name', 'Stop logging elevated sessions', 'Confirm standard users cannot modify service files and confirm the service still works'], 2, 'Verify both the permission boundary and the business function.')
    ],
    quiz: [
      question('What describes the security context of a Windows process?', ['Its access token', 'Its desktop wallpaper', 'Its file extension'], 0, 'A token carries identity, groups, and privileges used in access decisions.'),
      question('Which information should an administrator collect during a service review?', ['Only installed icons', 'Service identity, effective rights, file ownership, and change history', 'Only hostnames'], 1, 'The combination identifies what runs, as whom, and who can modify it.'),
      question('What distinguishes local administrator access from a domain privilege?', ['They are always equivalent', 'A 4624 event alone proves both', 'They have different scopes, which should be verified separately'], 2, 'Local and domain authorization apply at different boundaries.')
    ],
    takeaway: 'Connect elevated context to its effective permissions and a verified action before reporting impact.'
  },
  { number: 6, hours: 8, title: 'Linux Privilege Escalation', route: 'linux-privileges',
    lesson: 'Audit Linux privileged files and jobs', refs: ['linux-creds', 'privileged', 'audit'],
    objective: 'Recognize risky Linux permissions and verify privileged execution from a prepared audit record.',
    example: 'A Northstar reporting host runs a scheduled job and exposes a helper utility. You receive an inventory of owners and effective permissions.',
    terms: [
      ['Linux identities', 'A user ID (UID) identifies a user. A group ID (GID) identifies a group. Root is UID 0. File permissions and ownership help determine which files a process may read, write, or execute.'],
      ['Set-user-ID (SUID)', 'On a supported executable, the set-user-ID permission can make the executable run with the file owner’s effective user ID. A root-owned SUID executable warrants review for business need, provenance, and who can use or modify it.'],
      ['Scheduled jobs and root verification', 'Cron schedules commands. A root-owned job that relies on files writable by unprivileged users creates a trust-boundary risk. An audit entry with effective UID 0 supports privileged execution for that process, while the originating user and approval record give context.']
    ],
    hint: 'Look at the identity the process uses, and who can change the files that process trusts.',
    lab: [
      evidenceQuestion([['Inventory','Execution','Permission note'], ['L1 · Report job','Scheduled as root','Job input script is group-writable by trainees'], ['L2 · Export job','Scheduled as reports','Files are writable only by reports']], 'Which finding shows the clearer privilege-boundary risk?', ['L2 because it has an account name', 'L1 because lower-privileged users can modify a root job dependency', 'Neither because both are scheduled'], 1, 'A lower-privileged group can modify a dependency used by a root job. Restore appropriately restricted ownership and permissions.'),
      evidenceQuestion([['Audit field','Prepared value'], ['Originating UID','1005'], ['Effective UID','0'], ['Change approval','No matching record found']], 'What does the effective UID establish?', ['The originating user was root', 'No privileged process ran', 'The process ran with root’s effective identity'], 2, 'Effective UID 0 shows the process context. It does not by itself identify how the context was obtained.'),
      question('What should you do with an unexpected SUID binary found in inventory?', ['Verify ownership, package provenance, business need, and permissions', 'Run it to see what happens', 'Assume it proves compromise'], 0, 'A documented comparison with an approved baseline supports a defensible remediation decision.')
    ],
    quiz: [
      question('Which UID identifies root?', ['0', '1000', 'Any group ID'], 0, 'UID 0 is the root identity.'),
      question('Which field distinguishes an executable’s runtime context from the person who initiated it?', ['The display name', 'Effective UID versus originating UID', 'The filename extension'], 1, 'These values describe different parts of the execution record.'),
      question('What should a root-scheduled job avoid relying on?', ['Approved and restricted scripts', 'An auditable job schedule', 'Scripts writable by unprivileged users'], 2, 'Writable dependencies can cross the privilege boundary.')
    ],
    takeaway: 'Review both privileged identities and the files or configuration they trust.'
  },
  { number: 7, hours: 8, title: 'Pivoting & Lateral Movement', route: 'lateral-movement',
    lesson: 'Trace movement across network segments', refs: ['segmentation', 'logon', 'privileged'],
    objective: 'Reconstruct a possible path across hosts and choose a control that contains it.',
    example: 'Northstar’s employee network cannot directly reach the backups subnet. A reporting server can reach a secondary backup host for an approved task. A saved flow export shows activity inconsistent with that task.',
    terms: [
      ['Pivoting and lateral movement', 'Pivoting uses a system’s existing reachability as an intermediate path. Lateral movement means activity crossing to another system. An allowed connection can be normal, so check identity, purpose, and host events.'],
      ['SSH tunneling and port forwarding', 'An SSH tunnel can carry traffic inside an encrypted session. Port forwarding relays connections between endpoints. Administrators use them legitimately; compare observed paths with sanctioned management workflows.'],
      ['Credential reuse and restricted subnets', 'Reused accounts can widen reach across machines. Compare approved routes with observed flows and correlate logons. Connections from an intermediate host to numerous internal addresses can help scope the investigation.']
    ],
    hint: 'Look for the same identity and a close sequence of times across different source and destination hosts.',
    lab: [
      evidenceQuestion([['Time','Prepared observation'], ['09:10','One employee workstation logs on to REPORTS-01 as shared-ops'], ['09:11','REPORTS-01 logs on to BACKUP-01 with the same identity'], ['09:12','REPORTS-01 generates connections to several seldom-used backup addresses']], 'Which path best fits the records?', ['Employee workstation → reporting server → backup network', 'Backups → public internet only', 'Guest workstation → file server only'], 0, 'The reporting host links the first observed logon to the later activity in the backup subnet. Validate the timeline before attributing the actions.'),
      question('What should you check before describing the encrypted session as unauthorized forwarding?', ['Whether the hostname is short', 'Change records, endpoint process details, and intended source and destination', 'Whether every encrypted session has the same purpose'], 1, 'Encryption alone does not demonstrate a tunnel or an unauthorized purpose.'),
      question('Which containment recommendation preserves a legitimate backup workflow?', ['Block access for everyone permanently', 'Give all staff backup access', 'Restrict the path to its approved management identity and service, then verify both paths'], 2, 'Scope the change to the trust boundary and confirm authorized jobs still work.')
    ],
    quiz: [
      question('What makes a system an intermediate path in this case?', ['Its hostname starts with REPORTS', 'It can connect to a network the original source cannot reach directly', 'Its IP is the largest'], 1, 'Different reachability at each hop makes an intermediate path possible.'),
      question('What reduces the impact of credential reuse?', ['Separate privileged identities and restrict where each may sign in', 'Share one administrator identity everywhere', 'Extend the guest VLAN to backups'], 0, 'Distinct identities and restricted logons reduce the number of systems one account can reach.'),
      question('Which source adds context to firewall flow records?', ['Only the server label', 'A keyboard model', 'Target logons and source endpoint records'], 2, 'Host logs can show who used a path and what happened at each end.')
    ],
    takeaway: 'Map the route first, then confirm the identity, authorization, and actions at each hop.'
  },
  { number: 8, hours: 10, title: 'Active Directory Attacks', route: 'directory-defense',
    lesson: 'Investigate directory and Kerberos anomalies', refs: ['ad', 'ticket-log', 'privileged'],
    objective: 'Use directory inventory and prepared Kerberos records to distinguish normal service use from activity that deserves investigation.',
    example: 'The domain controller at Northstar records an unusual pattern of ticket requests from a design workstation. A directory export identifies account owners and nested group memberships.',
    terms: [
      ['Directory structure and LDAP', 'Active Directory (AD) stores domain objects and relationships. Lightweight Directory Access Protocol (LDAP) can query directory data subject to access permissions. Review authorized inventories of users, nested groups, and service accounts when assessing privilege.'],
      ['Kerberos ticket flow', 'The domain controller’s Key Distribution Center (KDC) issues a ticket-granting ticket. That ticket lets a client request a service ticket. The client presents the service ticket to the target service.'],
      ['Service accounts and Kerberoasting risk', 'A service principal name (SPN) associates a service with an identity. Kerberoasting refers to abuse of service-ticket material for offline password guessing. Weak service account credentials raise this risk. Review ticket anomalies and use managed, strong service credentials where supported.'],
      ['Directory abuse and verification', 'Broad directory reads, unexpected privileged group changes, and abnormal ticket patterns merit investigation. Check group-change records and audit the affected account before concluding that an escalation succeeded.']
    ],
    hint: 'Ticket requests can be normal. Compare the requester, volume, requested services, and baseline.',
    lab: [
      evidenceQuestion([['Prepared record','Observation'], ['D1','Design workstation requests service tickets for numerous unfamiliar SPNs'], ['D2','Requests are recorded in event 4769'], ['D3','The accounts include a reporting identity with manually managed credentials']], 'What should you report?', ['Confirmed password recovery', 'Confirmed Domain Admin membership', 'Unusual ticket activity requiring investigation and service-account review'], 2, 'The records show ticket requests and a risky account-management pattern. They do not demonstrate password recovery.'),
      evidenceQuestion([['Directory object','Inventory finding'], ['svc-report','SPN is registered; nested group grants an unnecessary privileged role'], ['svc-print','SPN is registered; assigned only required printing permissions']], 'Which account should you prioritize for access review?', ['svc-report', 'svc-print', 'Both have identical risk'], 0, 'The reporting identity has unnecessary privileges, raising the impact if it is misused.'),
      question('What should the owner verify after reducing service-account privileges?', ['Only whether the name still resolves', 'That the application works and the account retains only required rights', 'That 4769 is disabled'], 1, 'Validate least privilege and continuity of the service.')
    ],
    quiz: [
      question('Which component issues Kerberos tickets?', ['An Ethernet switch', 'The KDC', 'The file share'], 1, 'The Key Distribution Center issues Kerberos tickets.'),
      question('What does a 4769 event record?', ['A Kerberos service-ticket request', 'Guaranteed access to every file', 'A planned firewall change'], 0, 'It records a request for a Kerberos service ticket, with fields that help investigation.'),
      question('Why inspect nested groups?', ['Nested groups always remove privileges', 'They describe IP routes', 'Membership can grant rights indirectly'], 2, 'Authorization may flow through more than one level of group membership.')
    ],
    takeaway: 'Correlate service-ticket activity with identity inventory and effective privileges. Keep confirmed findings separate from suspected credential misuse.'
  },
  { number: 9, hours: 8, title: 'Detection & Network Defense', route: 'network-detection',
    lesson: 'Find unusual traffic in network telemetry', refs: ['audit', 'segmentation', 'captures'],
    objective: 'Correlate low-volume and burst activity with other logs and identify a policy gap.',
    example: 'Northstar receives a burst alert from one host and a second report of occasional unusual connections from another. The analyst compares flow summaries, firewall records, and endpoint events.',
    terms: [
      ['Network logging', 'Flow summaries record who communicated and when. Firewall logs add rule decisions. Endpoint and identity logs add process and account context. Synchronize timestamps before correlating records.'],
      ['Burst and low-volume patterns', 'A burst stands out in a short time window. Sparse events can become visible when aggregated across a longer period and compared with each host’s usual destinations. Neither traffic pattern proves malicious intent.'],
      ['Firewall policy verification', 'Traffic that reaches a restricted service may indicate an overly broad allow rule, a routing exception, or logs taken at a different point. Compare matched rules, routes, and target evidence before naming the cause.']
    ],
    hint: 'Aggregate the sparse events over time, then confirm the result against the expected access policy.',
    lab: [
      evidenceQuestion([['Source','Prepared flow summary'], ['DIAG-01','80 destinations in under a minute; approved audit window'], ['DESIGN-03','A few new server destinations each hour; no matching change record']], 'Which action makes best use of both observations?', ['Investigate only the burst because it has more packets', 'Disable all alerts during audits', 'Confirm the approved burst and aggregate the sparse events against DESIGN-03’s baseline'], 2, 'Volume is one signal. Authorization and deviation from the device’s normal behavior add context.'),
      evidenceQuestion([['Log','Observation'], ['Firewall','Guest traffic allowed by a broad legacy rule'], ['Server','Connection accepted on a service denied to guests by policy']], 'What is the strongest next step?', ['Review the matched rule and validate a narrower policy from allowed and denied sources', 'Conclude every firewall was bypassed', 'Delete the logs'], 0, 'The matched rule and target acceptance support a specific policy gap to verify.'),
      question('What helps link sparse flow events to the same process?', ['DNS branding', 'Correlated endpoint telemetry with consistent timestamps', 'The count of monitoring dashboards'], 1, 'Time alignment and endpoint records help identify the process associated with the flows.')
    ],
    quiz: [
      question('What does a successful connection through a policy boundary tell you?', ['The connection was observed; verify which rule and route applied', 'All firewalls were disabled', 'The host was compromised'], 0, 'Use rule decisions and target evidence to find the cause.'),
      question('What makes a longer observation window useful?', ['It removes all false positives', 'It can bring sparse events into view', 'It replaces all endpoint records'], 1, 'Aggregate sparse events while preserving context to avoid overclaiming.'),
      question('Which combination best supports triage?', ['Only port names', 'Traffic volume alone', 'Network, endpoint, and identity logs linked by time and host'], 2, 'Multiple evidence sources support more precise conclusions.')
    ],
    takeaway: 'Use baselines to detect quiet changes and verify enforcement from both sides of a boundary.'
  },
  { number: 10, hours: 4, title: 'Final Enterprise CTF Challenge', route: 'enterprise-challenge',
    lesson: 'Reconstruct the Northstar enterprise incident', refs: ['audit', 'logon', 'ticket-log'],
    objective: 'Complete five investigation checkpoints and defend a containment recommendation with the evidence provided.',
    example: 'Northstar’s response team has five short evidence packets. Review them in order and determine what each establishes. This capture-the-flag (CTF) challenge awards completion through defensible findings at each checkpoint.',
    terms: [
      ['Scope and chronology', 'Order the events by timestamp and record which host, account, and source produced each observation. Separate direct observations from inferences.'],
      ['Claims and impact', 'Credential exposure does not prove reuse. Assigned privileges do not prove a privileged action. A directory query does not prove a group change.'],
      ['Containment', 'Propose a narrowly scoped action, preserve evidence, and verify that expected operations still work afterward.']
    ],
    hint: 'At each checkpoint, choose the strongest claim supported by the record itself.',
    lab: [
      evidenceQuestion([['Checkpoint','Evidence'], ['C1 · Initial access','09:02 · virtual private network (VPN) log records an unexpected successful sign-in from an unfamiliar device; multi-factor authentication record absent']], 'What can you conclude about initial access?', ['The exact entry method is known', 'An unusual sign-in occurred and needs corroboration', 'No sign-in happened'], 1, 'Verify identity and device evidence before attributing the access method.'),
      evidenceQuestion([['Checkpoint','Evidence'], ['C2 · Local privilege','09:07 · UTIL-01 elevated process event correlated to the session; domain groups unchanged in directory snapshot']], 'Which scope does C2 establish?', ['Local elevated activity', 'Domain-wide control', 'No privilege change anywhere'], 0, 'The process is elevated on UTIL-01. Domain-level privilege is a separate question.'),
      evidenceQuestion([['Checkpoint','Evidence'], ['C3 · Credential discovery','09:10 · endpoint alert logs access to an approved credential store from an unexpected process; no exported secret content']], 'What should the response team document about credentials?', ['All passwords are confirmed recovered', 'There is no risk because the password is absent from the log', 'Potential exposure, with credential recovery unverified'], 2, 'Review affected identities and preserve endpoint evidence. The alert does not establish recovered secret material.'),
      evidenceQuestion([['Checkpoint','Evidence'], ['C4 · Lateral movement','09:13 · matching target logon and firewall flow connect UTIL-01 to BACKUP-01 using the same service identity']], 'Which investigation step follows from C4?', ['Confirm the source-to-target path and examine authorized account use on both hosts', 'Conclude the whole subnet was compromised', 'Ignore the target logon'], 0, 'Correlated records establish a path and support scoping the account use.'),
      evidenceQuestion([['Checkpoint','Evidence'], ['C5 · Domain activity','09:18 · unusual directory group reads and service-ticket requests; no matching privileged membership change in the reviewed records']], 'What is the strongest domain-level conclusion?', ['Domain privilege escalation is confirmed', 'Directory discovery is observed, while domain escalation is unverified', 'The domain controller did not exist'], 1, 'The evidence supports directory activity. A verified group or authorization change would be needed for the stronger claim.')
    ],
    quiz: [
      question('What should you preserve first during triage?', ['Only screenshots of filenames', 'Time-aligned records and the sources that produced them', 'Passwords in plain text'], 1, 'Evidence provenance and chronology make the findings checkable.'),
      question('Which containment response fits the evidence?', ['Disable every service account permanently', 'Assume the entire domain is lost', 'Restrict the observed host path and review the affected identity while preserving approved services'], 2, 'A scoped action addresses the confirmed path without unnecessary disruption.'),
      question('What belongs in the handover?', ['Confirmed findings, open questions, and how to verify containment', 'Only the most alarming claim', 'Only a list of ports'], 0, 'A useful handover gives the next analyst evidence, uncertainty, and follow-up checks.')
    ],
    takeaway: 'Build a timeline of verified observations. Use the separate report capstone to practise writing a concise finding, recommendation, and verification plan.'
  }
];

const inventoryReview = {
  objective: 'Cross-check banners, share and account inventories, and monitoring records before declaring a service outdated.',
  example: 'Northstar’s inventory team reviews saved service responses, share permissions, account memberships, and monitoring exports for a scheduled access review.',
  terms: [
    ['Banners and software lifecycle', 'A saved banner is one clue about a service. Verify the package version and vendor support status through an approved inventory before flagging it as outdated.'],
    ['Shares, accounts, and groups', 'An SMB share list records what was visible to a particular account. A group membership export can help explain access; validate effective permissions separately.'],
    ['SNMP evidence', 'Simple Network Management Protocol (SNMP) object identifiers label device values. Treat exports as a view of what the monitoring system could read, with provenance and access scope.']
  ],
  hint: 'Different records answer different questions. Compare the same asset and time when reconciling them.',
  lab: [
    evidenceQuestion([['Record','Observation'], ['Banner','Legacy Web 2.4'], ['Verified software inventory','Product updated and supported; custom banner retained']], 'What should you report about the banner?', ['It proves the service is outdated', 'It is stale and cannot establish installed version', 'The inventory and banner always report the same thing'], 1, 'The verified inventory addresses installed software. The banner is a presentation string.'),
    evidenceQuestion([['Record','Observation'], ['Share list','Designs visible to auditor01'], ['Directory export','auditor01 is in Reviewers'], ['Permission report','Reviewers have read-only rights']], 'What access is evidenced?', ['Visibility and read rights for that account', 'Write rights for everyone', 'No share exists'], 0, 'Account context and effective permissions determine what can be reported.'),
    question('What should accompany values taken from an SNMP export?', ['A guessed device password', 'An invented software version', 'The device, object identifier, timestamp, and collection context'], 2, 'Context makes the record reproducible and limits overclaiming.')
  ],
  quiz: [
    question('Which source best confirms an installed version?', ['A current verified software inventory', 'A generic banner', 'The TCP port number'], 0, 'A current inventory can confirm the package rather than an external hint.'),
    question('What separates a visible share from a writeable share?', ['The share’s name length', 'The effective permissions for the account', 'The host’s subnet mask'], 1, 'Visibility and write rights are different access decisions.'),
    question('What should you do when service evidence disagrees?', ['Report the oldest version as confirmed', 'Discard all records', 'Reconcile asset identity and timestamps, then document uncertainty'], 2, 'Resolve provenance first and keep remaining uncertainty explicit.')
  ],
  takeaway: 'Use prepared enumeration records to verify inventory claims and document what remains unknown.'
};
