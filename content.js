'use strict';

const resources = [
  { id: 'basics', provider: 'Cisco Networking Academy', title: 'Networking Basics', text: 'Start with devices, addressing, and how networks carry data.', label: 'Free account', url: 'https://www.netacad.com/courses/networking-basics' },
  { id: 'tracer', provider: 'Cisco Networking Academy', title: 'Getting Started with Cisco Packet Tracer', text: 'Build and test networks in a simulator.', label: 'Free account · software download', url: 'https://www.netacad.com/courses/getting-started-cisco-packet-tracer/1000' },
  { id: 'captures', provider: 'Wireshark', title: 'Sample Captures', text: 'Download example packet captures, including DHCP, DNS, and TCP traffic.', label: 'Packet capture downloads · Wireshark for analysis', url: 'https://wiki.wireshark.org/samplecaptures' },
  { id: 'ad', provider: 'Microsoft Learn', title: 'Active Directory Domain Services', text: 'See how a Windows domain organizes users, computers, and shared resources.', url: 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/active-directory-domain-services' },
  { id: 'dns', provider: 'Microsoft Learn', title: 'How Active Directory uses DNS', text: 'Learn how clients use DNS to find domain controllers.', url: 'https://learn.microsoft.com/en-us/training/modules/understand-active-directory-domain-name-system/' },
  { id: 'smb', provider: 'Microsoft Learn', title: 'SMB file sharing overview', text: 'Learn how Windows clients access shared files over a network.', url: 'https://learn.microsoft.com/en-us/windows-server/storage/file-server/file-server-smb-overview' },
  { id: 'sid', provider: 'Microsoft Learn', title: 'Windows security identifiers', text: 'Understand security identifiers (SIDs) and relative identifiers (RIDs).', url: 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/understand-security-identifiers' },
  { id: 'states', provider: 'Nmap documentation', title: 'Meaning of port states', text: 'Read what open, closed, and filtered observations mean.', url: 'https://nmap.org/book/man-port-scanning-basics.html' },
  { id: 'snmp', provider: 'RFC Editor', title: 'RFC 3411 · SNMP architecture', text: 'Reference for Simple Network Management Protocol (SNMP) concepts.', url: 'https://www.rfc-editor.org/rfc/rfc3411' },
  { id: 'segmentation', provider: 'MITRE ATT&CK', title: 'Network segmentation', text: 'Defensive controls for restricting network paths.', url: 'https://attack.mitre.org/mitigations/M1030/' },
  { id: 'privileged', provider: 'MITRE ATT&CK', title: 'Privileged account management', text: 'Limit where privileged identities can be used and what they can do.', url: 'https://attack.mitre.org/mitigations/M1026/' },
  { id: 'password-policy', provider: 'MITRE ATT&CK', title: 'Password policies', text: 'Controls for weak, reused, and attempted credentials.', url: 'https://attack.mitre.org/mitigations/M1027/' },
  { id: 'audit', provider: 'MITRE ATT&CK', title: 'Audit', text: 'Audit account, endpoint, and service configurations.', url: 'https://attack.mitre.org/mitigations/M1047/' },
  { id: 'logon', provider: 'Microsoft Learn', title: 'Windows event 4624', text: 'Interpret successful Windows logons and their context.', url: 'https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624' },
  { id: 'special-logon', provider: 'Microsoft Learn', title: 'Windows event 4672', text: 'Interpret special privileges assigned to a logon.', url: 'https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4672' },
  { id: 'ticket-log', provider: 'Microsoft Learn', title: 'Windows event 4769', text: 'Interpret Kerberos service-ticket request records.', url: 'https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4769' },
  { id: 'linux-creds', provider: 'Linux man-pages', title: 'Process credentials on Linux', text: 'Review real and effective user and group identities.', url: 'https://man7.org/linux/man-pages/man7/credentials.7.html' }
];

const curriculum = [
  { title: 'Foundation', description: 'How devices connect and decide where to send data.', lessons: [
    { title: 'Your First Enterprise Network', route: 'lesson', refs: ['basics', 'tracer'] }
  ] },
  { route: 'module-1', title: 'Internal Network Recon & Methodology', description: 'Module 1 · Make sense of enterprise services and network evidence.', lessons: [
    { title: 'DHCP and DNS records', route: 'dhcp-dns', topics: 'Address leases, A, PTR, and SRV records, and DNS inventory', refs: ['captures', 'dns'] },
    { title: 'VLANs, segmentation, and exposure', route: 'vlan', topics: 'Flat-network risks, access boundaries, and exposure mapping', refs: ['tracer'] },
    { title: 'Host reachability', route: 'reachability', topics: 'ICMP, ARP, and TCP evidence', refs: ['captures'] },
    { title: 'Workstation and directory evidence', route: 'directory', topics: 'Subnet identification, domain controllers, member servers, NetBIOS, and OS confidence', refs: ['ad', 'dns'] }
  ] },
  { route: 'module-2', title: 'Advanced Scanning & Enumeration', description: 'Module 2 · Interpret prepared traffic, service inventories, and reports.', lessons: [
    { title: 'TCP handshakes and port states', route: 'tcp-states', topics: 'SYN and full-connect traces, firewalls, and filtered observations', refs: ['captures', 'states'] },
    { title: 'OS and service fingerprints', route: 'fingerprints', topics: 'Banner interpretation and evidence confidence', refs: ['captures'] },
    { title: 'SMB shares and Windows identifiers', route: 'smb-identifiers', topics: 'Share permissions, SIDs, RIDs, and the concept of RID cycling', refs: ['smb', 'sid'] },
    { title: 'SNMP and service exposure reports', route: 'snmp-reports', topics: 'Management traffic, OIDs, full TCP inventories, versions, risks, and defensive controls', refs: ['snmp', 'states'] }
  ] },
  { title: 'Capstone', description: 'Use evidence to explain a network exposure.', lessons: [
    { title: 'Review the Northstar Studio network', route: 'capstone', refs: ['captures', 'smb', 'states'], topics: 'Network diagram, packet evidence, service inventory, and one-page report' }
  ] }
];

const firstLesson = {
  id: 'first-network',
  title: 'Your First Enterprise Network',
  objective: 'Given a workstation address and prefix, decide whether a destination is local or must be reached through a default gateway.',
  example: 'At Northstar Studio, an employee opens a shared file from their workstation. A switch connects devices on the employee subnet. The file server lives on a separate subnet, so the workstation sends the traffic through a router. A firewall can enforce rules about which traffic may pass. The company also has a guest network and a domain controller for employee sign-ins.',
  terms: [
    ['Client and server', 'A client requests a service. A server provides it. Opening a shared file makes your workstation the client.'],
    ['Switch and MAC address', 'A switch forwards local Ethernet frames using Media Access Control (MAC) addresses, which identify network interfaces on the local link.'],
    ['Router and default gateway', 'A router forwards packets between networks. The default gateway is the router address a device uses when it has no more specific route to a destination.'],
    ['IPv4, subnet mask, and CIDR', 'Internet Protocol version 4 (IPv4) assigns a four-part address. Classless Inter-Domain Routing (CIDR) writes the network prefix as /24. That is the mask 255.255.255.0, so the first three parts match for addresses in this lab’s local subnet.'],
    ['TCP, UDP, and ports', 'Transmission Control Protocol (TCP) provides a reliable connection. User Datagram Protocol (UDP) sends independent messages without establishing one. Ports help deliver that traffic to the right application.'],
    ['Firewall', 'A firewall allows or blocks traffic based on rules, such as denying guest access to a company file server.']
  ],
  takeaway: 'Compare the destination with the workstation’s network prefix. For a local destination, send directly on the local network. For a remote destination, use the applicable route, which is the default gateway in this lab.',
  quiz: [
    { prompt: 'Which device forwards Ethernet frames within a local network?', choices: ['Switch', 'Router', 'File server'], answer: 0, explanation: 'A switch uses MAC addresses to deliver Ethernet frames on the local network.' },
    { prompt: 'Which network contains 192.168.10.24/24?', choices: ['192.168.24.0/24', '192.168.10.0/24', '192.168.20.0/24'], answer: 1, explanation: 'The first 24 bits identify the network. Clearing the host bits gives 192.168.10.0/24.' },
    { prompt: 'Where does the workstation send traffic for 192.168.20.50 in this lab?', choices: ['Directly to the file server’s local interface', 'To the guest network', 'To its default gateway, 192.168.10.1'], answer: 2, explanation: '192.168.20.50 is outside 192.168.10.0/24. The default gateway is the workstation’s next hop.' }
  ]
};
