'use strict';

function question(prompt, choices, answer, explanation) {
  return { prompt, choices, answer, explanation };
}

const moduleLessons = {
  'dhcp-dns': {
    objective: 'Read an address lease and distinguish the three DNS records Northstar uses to find devices and services.',
    example: 'A new Northstar Studio laptop needs an Internet Protocol version 4 (IPv4) address before it can use the office network. After it gets a lease, it asks its configured name server where the file service and domain controller are.',
    terms: [
      ['DHCP', 'Dynamic Host Configuration Protocol (DHCP) can supply an IPv4 address, subnet mask, gateway, and DNS server. A typical initial exchange is Discover, Offer, Request, Acknowledge (DORA).'],
      ['DNS and A records', 'The Domain Name System (DNS) resolves names and publishes service information. An A record maps a hostname to an IPv4 address.'],
      ['PTR and SRV records', 'A pointer (PTR) record provides a reverse lookup from an address to a name. A service (SRV) record identifies a service endpoint, including its target hostname and port.'],
      ['DNS enumeration', 'A defender can review authorized DNS records and compare them with an asset inventory. DNS records may be missing or stale, so use another source when verifying a device.']
    ],
    hint: 'The client looks for a server first. For DNS, ask whether you start with a name, an address, or a service.',
    lab: [
      { sequence: ['Request', 'Acknowledge', 'Discover', 'Offer'], order: [2, 3, 0, 1],
        prompt: 'Put the initial DHCP exchange in order.',
        explanation: 'The client discovers servers, receives an offer, requests the offered address, and receives an acknowledgement.' },
      { table: [['DNS record', 'Value'], ['files.northstar.test · A', '192.168.20.50'], ['50.20.168.192.in-addr.arpa · PTR', 'files.northstar.test'], ['_ldap._tcp.northstar.test · SRV', 'dc01.northstar.test · port 389']],
        ...question('You have 192.168.20.50 and want its published name. Which record do you use?', ['A', 'PTR', 'SRV'], 1, 'The PTR record maps the address back to files.northstar.test.') },
      question('Which record points to the endpoint for Lightweight Directory Access Protocol (LDAP)?', ['A', 'PTR', 'SRV'], 2, 'The SRV record provides the target hostname and port for the service. An A record can resolve that hostname afterward.')
    ],
    quiz: [
      question('Which service can supply a default gateway to a new client?', ['DHCP', 'DNS', 'LDAP'], 0, 'DHCP can include the default gateway as a lease option.'),
      question('What normally follows a DHCP Offer in an initial lease?', ['Discover', 'Request', 'Acknowledge'], 1, 'The client sends a Request for the offered settings.'),
      question('Which record maps files.northstar.test to an IPv4 address?', ['SRV', 'PTR', 'A'], 2, 'An A record provides the forward mapping from hostname to IPv4.')
    ],
    takeaway: 'When a workstation cannot reach a service by name, check its address settings and resolver before checking the relevant DNS record.'
  },
  'vlan': {
    objective: 'Explain how segmentation and routing policy change who can reach Northstar’s file server.',
    example: 'Northstar Studio keeps employees on 192.168.10.0/24, servers on 192.168.20.0/24, and guests on 192.168.30.0/24. Its policy permits employees to access the file server but denies that access to guests.',
    terms: [
      ['Virtual local area network (VLAN)', 'A VLAN is a logical grouping of switch ports and devices. It creates a separate local broadcast domain.'],
      ['Routing and policy', 'A router can connect the VLANs. A firewall or access control list can then apply rules to traffic crossing the boundary.'],
      ['Flat network', 'Devices on the same local segment can often communicate directly. When guests and internal systems share a flat network, a routing rule may never see that local traffic.'],
      ['Exposure mapping', 'Record source segment, destination, service, expected access, and observed result. This gives you a specific policy to test.']
    ],
    hint: 'The flat model places every device on one segment. The segmented model applies an explicit guest-to-file-server deny rule.',
    lab: [
      { simulation: 'vlan', ...question('After comparing the profiles, which one lets the employee open a file share while blocking the guest?', ['Flat network', 'Segmented with policy', 'Neither profile'], 1, 'The segmented profile applies a guest deny rule at the routing boundary and still permits employee access.') },
      question('You observe a guest reaching the file server in the segmented profile. What should you verify first?', ['The guest-to-server routing and firewall rules', 'The file server wallpaper', 'The directory’s DNS name only'], 0, 'Check the controls and path responsible for enforcing the guest restriction. Compare observed reachability with the intended policy.')
    ],
    quiz: [
      question('What does a VLAN separate at the switching layer?', ['Local broadcast domains', 'File names', 'User passwords'], 0, 'A local broadcast normally stays inside its VLAN.'),
      question('What makes the guest restriction work across the VLANs in this example?', ['Different display names', 'The explicit access policy', 'The file name extension'], 1, 'Routing connects the subnets. The access policy decides which traffic can cross.'),
      question('What should accompany an observed result in an exposure map?', ['The time on the wallpaper', 'Only the device model', 'The source, destination, service, and expected access'], 2, 'These fields let you compare the observation with a specific intended rule.')
    ],
    takeaway: 'Test a segmentation policy from each source group. Success means the allowed path works and the restricted path is blocked.'
  },
  'reachability': {
    objective: 'Distinguish what ARP, ICMP, and TCP observations establish about a host.',
    example: 'An employee at Northstar Studio says 192.168.20.50 did not answer a ping. The help desk compares the ping result with local address resolution and a prepared file-service trace.',
    terms: [
      ['ARP', 'Address Resolution Protocol (ARP) resolves a local IPv4 address to a Media Access Control (MAC) address. For a remote destination, the workstation normally resolves the gateway instead.'],
      ['ICMP', 'Internet Control Message Protocol (ICMP) carries network messages, including echo requests and replies. A missing echo reply has multiple possible causes.'],
      ['TCP', 'A Transmission Control Protocol (TCP) response supplies evidence about a particular connection attempt. A successful TCP handshake can coexist with an unanswered ping.']
    ],
    hint: 'Identify which address actually sent each reply. A gateway reply and a server reply support different conclusions.',
    lab: [
      { table: [['Evidence', 'Observation'], ['ARP', '192.168.10.1 replies with its MAC address'], ['ICMP', 'No echo reply from 192.168.20.50'], ['TCP', 'File server returns SYN-ACK on TCP port 445']],
        ...question('What conclusion is supported for the file server from the employee network?', ['It is off', 'Its file-service port responded even though ping was unanswered', 'The gateway replied to ping'], 1, 'SYN-ACK is evidence that the TCP service responded from this source. The echo timeout alone does not establish why ping failed.') },
      question('Whose local MAC address did the workstation learn before sending to the remote server?', ['The gateway’s', 'The file server’s', 'The guest workstation’s'], 0, 'ARP resolves the next hop on the employee subnet, which is the gateway in this example.')
    ],
    quiz: [
      question('Which protocol supplies an IPv4-to-MAC mapping on a local link?', ['DNS', 'ARP', 'ICMP'], 1, 'ARP resolves local IPv4 addresses to link-layer addresses.'),
      question('What can a ping timeout establish by itself?', ['The host is powered off', 'All TCP services are blocked', 'No echo reply was observed'], 2, 'The reply could be filtered, lost, or absent for another reason.'),
      question('Which finding is specific to a TCP service?', ['A TCP handshake completed for a particular port', 'The gateway has a MAC address', 'An echo request was sent'], 0, 'The handshake is evidence about that connection and port from the observed source.')
    ],
    takeaway: 'Write down what replied, from where, and over which protocol. Combine observations before declaring a host unreachable.'
  },
  'directory': {
    objective: 'Identify the subnet, likely domain controller, and confidence limits in a workstation evidence packet.',
    example: 'Northstar Studio is investigating an incident involving an employee workstation. A responder receives its saved adapter settings, an internal DNS export, and a legacy name-service capture.',
    terms: [
      ['Domain controller', 'A domain controller runs Active Directory Domain Services. It stores directory information, supports domain sign-ins, and can replicate directory changes to other controllers.'],
      ['Member server and workstation', 'A member server joins the domain and provides a service such as file sharing. A workstation is the employee’s computer. Both can depend on directory services.'],
      ['NetBIOS', 'Network Basic Input/Output System (NetBIOS) over TCP/IP can supply legacy name and session services. A saved name response can suggest a computer or workgroup name.'],
      ['OS discovery', 'Operating system (OS) clues from a protocol or device name are estimates. A current inventory or confirmation from the device provides stronger evidence.']
    ],
    hint: 'A /24 workstation prefix defines its local subnet. Use an SRV record or an admin inventory for server roles instead of relying on legacy names alone.',
    lab: [
      { table: [['Source', 'Observation'], ['Adapter', '192.168.10.24/24 · gateway 192.168.10.1'], ['DNS SRV', '_ldap._tcp.dc._msdcs.northstar.test → dc01.northstar.test:389'], ['Legacy name response', 'DESIGN-WS01 · workgroup NORTHSTAR']],
        ...question('Which subnet was the workstation attached to?', ['192.168.20.0/24', '192.168.10.0/24', '192.168.30.0/24'], 1, 'The /24 mask identifies 192.168.10.0 as the workstation’s network.') },
      question('Which evidence points to a domain controller?', ['The default gateway address', 'The legacy workgroup name', 'The domain-controller SRV record for dc01'], 2, 'The SRV record advertises dc01 for the directory service. Cross-check it with the current inventory if available.'),
      question('How much OS information does the legacy name response establish?', ['It supplies a naming clue only', 'It proves the exact OS build', 'It proves this host is a controller'], 0, 'A name response does not establish a current operating system version or domain role.')
    ],
    quiz: [
      question('Which role stores the domain directory and supports sign-ins?', ['Guest workstation', 'Domain controller', 'Access switch'], 1, 'The domain controller runs the directory service.'),
      question('A domain-joined server hosting file shares has which role in this example?', ['Member server', 'Router', 'Domain controller by definition'], 0, 'A member server can provide files without hosting the domain directory.'),
      question('What is the strongest evidence for an exact OS version?', ['A suggestive computer name', 'An old NetBIOS capture', 'A current administrative inventory'], 2, 'A verified current inventory provides stronger evidence than a legacy naming clue.')
    ],
    takeaway: 'Cross-check a host’s network location, directory role, and OS separately. Each conclusion needs evidence that fits it.'
  },
  'tcp-states': {
    objective: 'Read prepared TCP traces and explain the observed port state from a particular network segment.',
    example: 'Two responders at Northstar review saved connection traces for the file server. One trace shows a complete connection, while another shows only a partial handshake.',
    terms: [
      ['TCP handshake', 'Transmission Control Protocol (TCP) uses SYN (synchronize), SYN-ACK (synchronize and acknowledge), and ACK (acknowledge) to establish a connection.'],
      ['SYN comparison', 'A SYN-only scan infers the port state from the initial response without completing a normal connection. A full-connect scan attempts to complete the handshake.'],
      ['Port states', 'An open port accepts connections. A closed port can be reached but has no listening service. Filtered describes a case where a filtering response or lack of a usable response prevents a clear open-or-closed determination.'],
      ['Firewall behavior', 'A firewall can drop or explicitly reject traffic. Silence alone does not prove a firewall is responsible. Check policy and logs against the source and destination.']
    ],
    hint: 'Look for the final client ACK. A reset can provide different evidence from silence.',
    lab: [
      { trace: [['File-service trace from employee network', ['Client sends SYN', 'Server replies SYN-ACK', 'Client sends ACK → connection established']], ['Prepared partial-handshake trace', ['Client sends SYN', 'Server replies SYN-ACK', 'Client stops without sending the establishing ACK']]],
        ...question('Which trace completes the TCP connection?', ['The partial-handshake trace', 'Both traces', 'The employee file-service trace'], 2, 'The employee trace contains the final client ACK. The partial-handshake trace stops before that step.') },
      { table: [['Observation', 'Response'], ['TCP port 445', 'SYN-ACK'], ['TCP port 23', 'RST (reset)'], ['TCP port 8443', 'No response']],
        ...question('What does the reset on port 23 support in this prepared trace?', ['The port is closed from this source', 'The connection completed', 'The host ignored the packet'], 0, 'The target returned a TCP reset in this trace, consistent with a reachable host and no listener on that port.') },
      question('How should the responder describe silence on port 8443?', ['Firewall confirmed', 'No response observed, cause unclear', 'Port confirmed open'], 1, 'Silence can be consistent with filtering, but packet loss, routing issues, or an unavailable host could also account for it.')
    ],
    quiz: [
      question('Which packet completes the three-way handshake?', ['The client’s ACK', 'The initial SYN', 'The server’s RST'], 0, 'The final acknowledgement confirms the connection.'),
      question('How does a full-connect observation differ from a SYN-only observation?', ['It uses ARP only', 'It attempts a complete TCP connection', 'It relies on a DNS PTR record'], 1, 'The distinguishing step is the completed TCP handshake if the service accepts it.'),
      question('Can port observations change depending on the source network?', ['Only for UDP', 'Never', 'Yes'], 2, 'Routing and filtering can change what the source can observe.')
    ],
    takeaway: 'Describe the port state and the evidence from the same observation point. Treat a suspected cause as a hypothesis until you verify it.'
  },
  'fingerprints': {
    objective: 'Grade the confidence of OS and service findings by comparing packet hints, banners, and inventory evidence.',
    example: 'A Northstar responder sees a web response header from an internal portal. The gateway publishes the portal through a reverse proxy, so the header may describe the proxy or an intentionally generic server label.',
    terms: [
      ['OS fingerprint', 'Response patterns such as TCP options can resemble a known operating system. Similar platforms and network intermediaries can produce overlapping clues.'],
      ['Service fingerprint', 'A valid protocol response identifies the protocol more reliably than a port number alone. A standard port can host another service.'],
      ['Banner', 'A banner or application header may report software and a version. Administrators and intermediaries can alter, omit, or replace this text.'],
      ['Confidence', 'Record what you observed, what you infer, and which independent evidence could confirm the finding.']
    ],
    hint: 'An application header tells you what was reported. A current inventory can confirm what is installed.',
    lab: [
      { table: [['Record', 'Observation'], ['TCP option pattern', 'Consistent with several OS profiles'], ['Application response', 'HTTP/1.1 200 OK'], ['Server header', 'Northstar Proxy']],
        ...question('Which conclusion has the strongest support from this capture?', ['The backend runs Windows Server', 'A particular patch is missing', 'The observed endpoint speaks Hypertext Transfer Protocol (HTTP)'], 2, 'The valid HTTP response supports the protocol finding. The exact backend OS and version remain unknown.') },
      question('What confidence fits the exact backend version before comparing the asset inventory?', ['High', 'Unknown from this evidence', 'Confirmed'], 1, 'The header contains a generic proxy label and TCP options do not determine a backend software version.')
    ],
    quiz: [
      question('What can a reverse proxy change in a response?', ['An application header or banner', 'The workstation’s physical MAC address', 'The CIDR definition'], 0, 'A proxy can add, remove, or replace application headers.'),
      question('What does the port number alone prove about the product?', ['Its patch level', 'Its vendor', 'No specific product identity'], 2, 'A service can run on an unusual or reassigned port.'),
      question('Which record would increase confidence in a version claim?', ['A generic server header', 'A verified software inventory for the actual backend', 'A hostname that sounds correct'], 1, 'An inventory tied to the backend is independent evidence for the installed version.')
    ],
    takeaway: 'Report protocol identity, product name, version, and OS with separate confidence judgments.'
  },
  'smb-identifiers': {
    objective: 'Use prepared share permissions and identity records to decide what a Northstar employee can access.',
    example: 'Northstar’s file server publishes a Design share. Maya can see the share and read the Brief folder, but she reports that saving an edit fails.',
    terms: [
      ['SMB', 'Server Message Block (SMB) lets clients use network shares and printers. A share inventory lists resources visible in a defined account or administrative context.'],
      ['Share and file permissions', 'Both layers can constrain access. A user who can see or read a share may lack permission to change the underlying files.'],
      ['SID and RID', 'A security identifier (SID) identifies a Windows security principal. In a domain account SID, the final relative identifier (RID) distinguishes the account within that domain.'],
      ['RID cycling', 'The term describes repeated attempts to resolve candidate RIDs to account names. In defensive review, unexpected repeated lookups can prompt a check of directory access and logs.']
    ],
    hint: 'For an edit to succeed, the relevant share and file permissions must both permit it. The last segment is the RID in the provided domain SIDs.',
    lab: [
      { table: [['Prepared evidence', 'Value'], ['Maya · Design share', 'Read and Change'], ['Maya · Brief folder permissions', 'Read only'], ['Maya · domain SID', 'S-1-5-21-112-223-334-1107'], ['Ravi · domain SID', 'S-1-5-21-112-223-334-1134']],
        ...question('Can Maya save an edit in Brief with these permissions?', ['Yes, because the share permits Change', 'No, the folder permissions allow only reading', 'Yes, because she can list the share'], 1, 'The file-system permissions prevent the edit even though the share layer grants Change.') },
      question('What is Ravi’s RID?', ['334', '223', '1134'], 2, 'The final segment, 1134, distinguishes Ravi within the example domain.')
    ],
    quiz: [
      question('What does SMB provide here?', ['Network file sharing', 'IPv4 leases', 'Name-to-address records'], 0, 'SMB provides access to network file shares.'),
      question('Does listing a share prove you can edit every file in it?', ['Yes', 'Only if it has a short name', 'No, file and folder permissions also matter'], 2, 'Share visibility and permission to modify the files are separate facts.'),
      question('Which event best matches the concept of RID cycling?', ['A DHCP lease renewal', 'Repeated account-name lookups across candidate relative identifiers', 'A completed TCP handshake'], 1, 'The concept involves repeated resolution of candidate relative identifiers.')
    ],
    takeaway: 'Verify share access and underlying file permissions with the account context that actually matters.'
  },
  'snmp-reports': {
    objective: 'Read prepared management and service records, then choose a control that addresses a documented exposure.',
    example: 'Northstar’s monitoring system collects switch health. An internal audit also supplies two TCP reports from different segments so a responder can compare observed access with the approved policy.',
    terms: [
      ['SNMP and OIDs', 'Simple Network Management Protocol (SNMP) lets a manager observe a managed device through its agent. An object identifier (OID) identifies a managed value, such as device name or interface status.'],
      ['Full TCP report', 'A full TCP port report summarizes which ports responded from an observation point across the conventional TCP port range. Version detection estimates the service product or version from responses.'],
      ['Exposure and controls', 'An open service is an exposure to evaluate against business need. Compare the reachable source, intended users, access rules, authentication, and verified inventory.'],
      ['Defensive priorities', 'Fix a confirmed access-policy conflict, then verify the result from both the allowed and blocked source segments.']
    ],
    hint: 'Compare the observed source segment with the intended policy. A banner by itself cannot prove a vulnerable version.',
    lab: [
      { table: [['Prepared SNMP record', 'Value'], ['Manager → agent', 'Monitoring host → switch-01'], ['OID', '1.3.6.1.2.1.1.5.0 (system name)'], ['Value', 'switch-01.northstar.test']],
        ...question('What did the manager read?', ['An administrator password', 'A list of Windows users', 'The managed device’s system name'], 2, 'The OID identifies the system-name object and its returned value names the switch.') },
      { table: [['Full TCP report excerpt · source', 'Server result', 'Expected access'], ['Employees', '445/TCP open · SMB', 'Allowed'], ['Guests', '445/TCP open · SMB', 'Denied'], ['Guests', '8443/TCP filtered', 'Denied']],
        ...question('Which finding conflicts with Northstar’s policy?', ['Employees can reach the file service', 'Guests can reach the SMB service', 'Port 8443 is filtered from guests'], 1, 'Guest SMB reachability is unexpected. Check the access rule on the guest-to-server path, then repeat the policy test from both segments.') },
      question('The prepared report lists the SMB version as unknown. How should that be recorded?', ['Keep the version unknown and verify it through inventory', 'Assume the newest version', 'Assume the oldest version'], 0, 'A reachable service is established by the report, but an unverified version should remain unknown.')
    ],
    quiz: [
      question('What does an OID identify?', ['A managed object', 'A TCP source port', 'A user’s file permission'], 0, 'An OID identifies a managed value in the SNMP model.'),
      question('Which source should you record in a service exposure report?', ['Only the publisher of the report', 'The observation network or segment', 'The file name'], 1, 'Reachability can differ by segment, so report where the observation came from.'),
      question('How should you verify an updated guest restriction?', ['Only test from an employee workstation', 'Only read the policy name', 'Verify guests are blocked and employees retain intended access'], 2, 'Testing both paths checks that the restriction works and the allowed path is still available.')
    ],
    takeaway: 'Connect each finding to an observed path, an expected policy, and a verification step.'
  }
};
