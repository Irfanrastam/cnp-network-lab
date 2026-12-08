'use strict';

const briefings = {
  lesson: {
    title: 'Follow a packet to the file server', art: 'foundation',
    visual: 'A workstation connected by a glowing cable to a network switch.',
    premise: 'You clicked a file on your work laptop. See how the request reaches the right computer.',
    analogy: 'Think of a packet as a letter. The destination IP is the mailing address. The next hop is the place you hand the letter to on this leg of its trip.',
    steps: [
      ['Workstation', 'The app creates a request', 'Your laptop puts the request in an Internet Protocol (IP) packet and writes the file server’s address as the destination.'],
      ['Local switch', 'The packet crosses the local network', 'The laptop compares the address with its subnet. It sends a remote request to the gateway. The switch forwards the local Ethernet frame to that gateway.'],
      ['Router', 'The gateway chooses the next network', 'The router removes the local frame and puts the packet inside a new one for the next link. The server remains the IP destination.'],
      ['File server', 'The server responds', 'The server receives the request. Whether it shares a file depends on the application and your permissions.']
    ],
    check: question('What stays the packet’s destination when it leaves through the gateway?', ['The file server’s IP', 'The gateway’s IP', 'The local switch’s name'], 0, 'The gateway is the next hop. The packet is addressed to the server.')
  },
  'module-1': {
    title: 'Find your way around a company network', art: 'recon',
    visual: 'A router with connections to three workstations.',
    premise: 'A new employee laptop needs an address and a way to find services. Follow its first few requests.',
    analogy: 'Dynamic Host Configuration Protocol (DHCP) hands out temporary desk numbers. Domain Name System (DNS) is the directory that tells you where to find the room or service you want.',
    steps: [
      ['Address setup', 'Get network settings', 'The laptop can use DHCP to obtain an IP address, subnet prefix, default gateway, and DNS server for a limited time.'],
      ['Name lookup', 'Find the right host or service', 'An A record maps a name to an IPv4 address. A PTR record supports reverse lookup. An SRV record advertises a service endpoint, such as a directory server.'],
      ['Local checks', 'Learn what each response means', 'Address Resolution Protocol (ARP) works on the local link. A ping uses Internet Control Message Protocol (ICMP). A Transmission Control Protocol (TCP) reply can show that a particular connection path responded.'],
      ['Network boundary', 'Compare employee and guest access', 'Employee and guest devices can sit in separate virtual local area networks (VLANs). Confirm the routing and access policy at the boundary before interpreting a missing response.']
    ],
    check: question('Which service typically provides a laptop’s IP address and default gateway?', ['DNS', 'DHCP', 'ARP'], 1, 'DHCP supplies lease settings. DNS resolves names and publishes service information.')
  },
  'module-2': {
    title: 'Read the clues a service leaves behind', art: 'inventory',
    visual: 'A magnifying glass above a row of network ports.',
    premise: 'A help desk report says an internal service is open. Find out what that observation proves.',
    analogy: 'A doorbell can tell you someone answered. It cannot tell you their job title or whether you are allowed to enter.',
    steps: [
      ['Client', 'Start with the point of view', 'A port result describes what one source could see at one moment. A guest device and an employee device can get different responses.'],
      ['TCP response', 'Watch the handshake', 'A normal connection begins with SYN, SYN-ACK, then ACK. A reset and a missing reply represent different evidence. Compare a short trace with a full handshake.'],
      ['Service clue', 'Identify what spoke', 'A protocol reply or banner can suggest a service and sometimes its version. Saved file shares, group membership, and Simple Network Management Protocol (SNMP) records provide separate clues.'],
      ['Asset record', 'Verify what is installed', 'Compare the response with the package and device inventory. A service can keep an old-looking banner after an upgrade. Record software or operating system as unknown when evidence is incomplete.']
    ],
    check: question('A port replied, but its banner looks old. What best verifies the installed software?', ['The port number', 'The current asset inventory', 'An unanswered ping'], 1, 'The current inventory can confirm what actually runs behind that banner.')
  },
  'module-3': {
    title: 'Follow a service alert from exposure to evidence', art: 'services',
    visual: 'Three server racks beside an amber warning light.',
    premise: 'An office service is reachable and its host shows unusual activity. Work out which observations actually connect.',
    analogy: 'An unlocked lobby door is an exposure. A camera showing someone inside is a different piece of evidence.',
    steps: [
      ['Service', 'Identify what people can reach', 'File sharing, anonymous file transfer, and remote login serve different business purposes. Compare which groups and networks should reach each service.'],
      ['Policy', 'Find a misconfiguration', 'A writable share for guests is a concrete issue when only employees should change files. Check effective file permissions as well as the share settings.'],
      ['Process', 'Read the shell clues', 'A command interpreter spawned by a service deserves review. An outbound connection suggests a reverse-shell pattern. A bind-shell pattern involves a listener waiting for incoming connections.'],
      ['Verification', 'Confirm impact and preserve access', 'Check the process and network records together. Restrict the unexpected path, then confirm the legitimate service still works.']
    ],
    check: question('What supports a stronger claim of unexpected shell activity?', ['A port number alone', 'A matching interpreter process and connection record', 'A guest label on an asset'], 1, 'Correlated process and connection evidence is stronger than simple service exposure.')
  },
  'module-4': {
    title: 'Make sense of suspicious sign-ins', art: 'credentials',
    visual: 'An access badge beside a locked checkpoint.',
    premise: 'Several usernames fail to sign in, then a service account succeeds from the same unfamiliar device.',
    analogy: 'A building’s access log may show that a badge opened a door. It takes additional evidence to tell how the badge was obtained or used.',
    steps: [
      ['Identity', 'Identify the account and method', 'Kerberos uses tickets. NT LAN Manager (NTLM) uses challenge-response. The protocol field tells you which mechanism was recorded.'],
      ['Failures', 'Look for a pattern', 'Many failures across accounts can suggest password spraying. Compare the timing, source, and normal behavior before deciding.'],
      ['Success', 'Correlate the successful logon', 'Match the account, source, target, and time across identity and endpoint records. A successful NTLM logon alone does not establish pass-the-hash.'],
      ['Controls', 'Reduce the impact', 'Review password policy, keep local administrator credentials unique, and use stronger authentication where supported. Verify which accounts and machines were affected.']
    ],
    check: question('Does an unexpected successful NTLM logon by itself prove hash-based credential abuse?', ['Yes', 'Only if the device is Windows', 'No, compare more identity and endpoint evidence'], 2, 'The logon records the mechanism and context. It does not establish how credential material was obtained or used.')
  },
  'module-5': {
    title: 'Understand Windows privilege boundaries', art: 'windows',
    visual: 'A desktop computer and shield above a stepped platform.',
    premise: 'A Windows utility service runs with high privileges, but its program files have broad write permissions.',
    analogy: 'Think of a service as a worker with a master key. Anyone allowed to rewrite the worker’s instructions may cross a boundary they were meant to stay behind.',
    steps: [
      ['Account', 'Identify whose privileges are in use', 'Windows uses an access token to describe a process’s identity, groups, and privileges. Check the process context when deciding whether an action was elevated.'],
      ['Service', 'Check the files the service trusts', 'A privileged service should depend on files and settings writable only by authorised administrators or service owners.'],
      ['Windows logs', 'Check whether activity was elevated', 'Correlate logon and privilege-assignment records using the host and logon identifier. Use process records to support what actually ran.'],
      ['Repair', 'Prove the permission repair works', 'Remove unnecessary writes. Confirm standard users cannot modify the service assets and that administrators can still run the approved service.']
    ],
    check: question('Which inventory finding warrants review first?', ['A privileged service relies on files standard users can modify', 'A service has a short name', 'A process has a documented owner'], 0, 'A less privileged user should not be able to change files that an elevated service trusts.')
  },
  'module-6': {
    title: 'Understand Linux permissions and root activity', art: 'linux',
    visual: 'A server between two protected access steps.',
    premise: 'A reporting job runs as root on a schedule and relies on a script that trainees can edit.',
    analogy: 'A scheduled job is like a checklist followed at a set time. It matters who can rewrite the checklist and what authority the person following it has.',
    steps: [
      ['User identity', 'Identify the process context', 'A user identifier (UID) represents a Linux user. Root has UID 0. The effective UID is the identity used in many permission checks.'],
      ['Executable', 'Understand set-user-ID', 'On supported executables, the set-user-ID (SUID) bit can change which user owns the effective execution context. Review unexpected privileged helpers against the approved inventory.'],
      ['Scheduler', 'Check what cron trusts', 'Cron starts scheduled jobs. Inspect who can change a privileged job, its scripts, and other files it depends on.'],
      ['Audit', 'Separate evidence from explanation', 'Effective UID 0 establishes root context for the observed process. Correlate the initiating identity, expected schedule, and approval record to understand why it happened.']
    ],
    check: question('What does effective UID 0 establish in a process record?', ['The initiating user always signed in as root', 'The process ran with root’s effective identity', 'Every process on the machine was privileged'], 1, 'The effective UID refers to the recorded process context.')
  },
  'module-7': {
    title: 'Trace a path across network segments', art: 'lateral',
    visual: 'A bridge links two office buildings.',
    premise: 'An employee machine cannot normally reach backups. A reporting server has a narrowly approved path into that subnet.',
    analogy: 'A loading dock may connect two buildings that visitors cannot move between directly. Check who used the dock and which deliveries were authorised.',
    steps: [
      ['Workstation', 'Record the first connection', 'Note the source system, account, destination, and time. Check the earliest event you can corroborate.'],
      ['Intermediate host', 'Identify a possible pivot', 'A host with access to two networks may provide an intermediate path. An encrypted connection alone does not prove forwarding or an unauthorised tunnel.'],
      ['Backup subnet', 'Look for a matching target logon', 'Compare endpoint logons and network flow records. The same identity across hosts can make credential reuse a hypothesis worth reviewing.'],
      ['Containment', 'Restrict the path with care', 'Contain the affected path or identity. Re-test from restricted networks and verify approved backup jobs still work.']
    ],
    check: question('What helps establish a path between two hosts?', ['Only the subnet label', 'Matching target logons and network flow records', 'Only the time the analyst opened the ticket'], 1, 'Correlated records add evidence about route, identity, and timing.')
  },
  'module-8': {
    title: 'Follow an Active Directory service ticket', art: 'directory',
    visual: 'A server sits beneath a branching directory tree.',
    premise: 'An internal app uses a service account. Learn how a normal ticket request works before investigating unusual requests.',
    analogy: 'Think of a domain controller as a ticket desk. The first ticket lets you request service tickets. A specific service then checks its own ticket and access rules.',
    steps: [
      ['Directory', 'Look up users, groups, and services', 'Active Directory stores these objects and relationships. Lightweight Directory Access Protocol (LDAP) can read directory data according to the requester’s permissions.'],
      ['Ticket desk', 'Request a ticket for a service', 'A client with a ticket-granting ticket can ask the Key Distribution Center (KDC) for a service ticket.'],
      ['Application', 'Present the service ticket', 'The client presents the ticket to the service. The application still decides which actions that identity is allowed to perform.'],
      ['Investigator', 'Compare the pattern with baseline', 'Unexpected service-ticket activity merits review. Weak credentials on service accounts increase exposure to Kerberoasting. Ticket requests alone do not show that a password was recovered.']
    ],
    check: question('Which component issues Kerberos service tickets?', ['The office switch', 'The file server share list', 'The Key Distribution Center'], 2, 'The KDC issues the tickets clients use to authenticate to services.')
  },
  'module-9': {
    title: 'Spot a quiet anomaly in network records', art: 'detection',
    visual: 'A monitoring console shows a radar display and network paths.',
    premise: 'One device makes a burst of connections during a planned audit. Another quietly reaches new servers over several hours.',
    analogy: 'A single loud noise attracts attention. A repeated, unusual sound over several hours can be more important once you compare it with what is normal.',
    steps: [
      ['Flows', 'Collect source and destination records', 'Network flow records tell you which systems communicated and when. Look at both sudden spikes and repeated unusual activity.'],
      ['Baseline', 'Compare with normal patterns', 'Check approved work and expected destinations. Group sparse activity over a longer window to see whether it repeats.'],
      ['Policy logs', 'Check which network rule matched', 'Firewall decisions and server records can show whether a restricted connection was accepted and which policy allowed it.'],
      ['Endpoint logs', 'Add account and process context', 'Use timestamps, host identity, and endpoint logs to verify which application or account generated the traffic.']
    ],
    check: question('How can a defender notice activity spread over several hours?', ['Aggregate records over time and compare with baseline', 'Look only for the loudest single burst', 'Ignore expected and unexpected traffic alike'], 0, 'Longer aggregation can expose patterns that short windows miss.')
  },
  'module-10': {
    title: 'Solve the Northstar enterprise incident', art: 'challenge',
    visual: 'Five evidence icons connect to an incident map.',
    premise: 'Put five prepared observations in order. Each checkpoint asks you to decide what the evidence establishes.',
    analogy: 'Treat the investigation like a case file. Each clue supports part of the timeline, and every conclusion needs a record someone else can check.',
    steps: [
      ['Initial access', 'Identify where the timeline begins', 'Start with the unusual sign-in and corroborate the device, identity, and time.'],
      ['Local privilege', 'Check the scope of elevation', 'An elevated process on one host is a local finding. A domain-wide privilege change requires separate directory evidence.'],
      ['Credential discovery', 'Check for exposure', 'Unexpected access to a credential store may place identities at risk. Look for corroboration before claiming recovery or reuse.'],
      ['Movement', 'Link the next system', 'Match source flows and target logons to establish the observed path and the account involved.'],
      ['Domain activity', 'Check the directory impact', 'Separate unusual directory queries or ticket requests from evidence of an actual change to privileged membership.']
    ],
    check: question('An elevated process is confirmed on one host. What should the current finding say?', ['The entire domain was controlled', 'Local elevation was observed', 'Every credential was recovered'], 1, 'State the scope the evidence establishes. Domain privilege needs its own verification.')
  },
  capstone: {
    title: 'Turn a technical finding into a clear report', art: 'report',
    visual: 'A report clipboard and a shield.',
    premise: 'You need to tell Northstar’s network team what happened and how they can check the repair.',
    analogy: 'Write the report so the next person can repeat your reasoning, even if they were never part of the investigation.',
    steps: [
      ['Policy', 'State what should happen', 'Identify the expected access and the source, destination, and service involved.'],
      ['Evidence', 'Cite what you actually observed', 'Use packet or inventory record IDs and explain what each observation supports.'],
      ['Recommendation', 'Propose a scoped change', 'Address the access path while preserving required employee access.'],
      ['Verification', 'Retest both outcomes', 'Check that the restricted path fails and the approved path still succeeds.']
    ],
    check: question('What makes a recommendation verifiable?', ['A test for both the intended allow and intended deny behavior', 'Calling the entire network unsafe', 'Naming an unrelated service'], 0, 'Positive and negative checks verify both halves of the intended policy.')
  }
};
