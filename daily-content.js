'use strict';

// Keep this rotation unchanged so adding a future dated challenge never changes a past one.
const dailyChallengeBank = [
  {
    title: 'The guest packet that got through', topic: 'Firewall policy', route: 'incident',
    scenario: 'Northstar Studio says guests should never reach its file server. A guest packet reached it anyway. Correlate the policy and log to choose a repair.',
    records: [['Evidence','Observation'],['Access policy','Guests blocked; employees allowed'],['Firewall log','Guest → files:445 · LEGACY-ALLOW · allowed']],
    check: question('What should you change and verify?', ['Block file sharing for both networks','Restrict the guest path and retest both networks','Rename the firewall rule only'],1,'The matched rule allowed the guest path. Verify guests are blocked and employees still reach the service.')
  },
  {
    title: 'Find the right network setting', topic: 'DHCP', route: 'dhcp-dns',
    scenario: 'A new laptop received an address, but you need to check what it was told to use when contacting other subnets.',
    records: [['Lease field','Value'],['Address','192.168.10.24/24'],['Gateway','192.168.10.1'],['DNS server','192.168.20.10']],
    check: question('Which field identifies the usual next hop for a remote subnet?', ['Gateway','DNS server','The laptop address'],0,'The router identified as the default gateway is the next hop for remote destinations when no more specific route applies.')
  },
  {
    title: 'Find the name behind the address', topic: 'DNS', route: 'dhcp-dns',
    scenario: 'You know the IPv4 address in an incident log and want the hostname recorded by the organisation.',
    records: [['Record type','Directory clue'],['A','Host name to IPv4 address'],['PTR','Address to a published name'],['SRV','Service host and port']],
    check: question('Which DNS record best matches that lookup?', ['SRV','A','PTR'],2,'A PTR record is used for reverse address lookups. Validate the result against the device inventory if identity matters.')
  },
  {
    title: 'A server that replies without ping', topic: 'Reachability', route: 'reachability',
    scenario: 'An employee reports that the file server is offline. Compare the two saved observations from the same workstation.',
    records: [['Check','Observation'],['ICMP echo','No reply'],['TCP port 445','SYN-ACK returned']],
    check: question('What is the strongest supported conclusion?', ['The entire host is offline','The TCP endpoint responded even though ping did not','The firewall is definitely dropping every packet'],1,'A missing ping reply can have several causes. The TCP reply proves a response on that path.')
  },
  {
    title: 'The banner that never changed', topic: 'Service inventory', route: 'inventory-review',
    scenario: 'A banner still displays an old version after an approved upgrade. Decide which record to check before making a finding.',
    records: [['Source','Observation'],['HTTP banner','Legacy Web 2.4'],['Authenticated inventory','Supported version installed; custom banner unchanged']],
    check: question('How should you report the banner?', ['It establishes an unsupported server','It must be the name of the operating system','It is stale and cannot establish the installed version'],2,'A banner is service-presented text. A verified installed-software inventory is stronger evidence.')
  },
  {
    title: 'The badge and the locked file', topic: 'SMB permissions', route: 'service-smb-policy',
    scenario: 'A reviewer can find a project share. The role can read files but is meant to be unable to edit them.',
    records: [['Evidence','Observation'],['Share list','Designs visible to Reviewers'],['Effective file permissions','Read only']],
    check: question('What does this evidence establish?', ['Reviewers can read but cannot edit under these permissions','Reviewers can change all files','The share is publicly writable'],0,'Share visibility is separate from the permissions for an actual file operation.')
  },
  {
    title: 'Many accounts, one source', topic: 'Authentication', route: 'credential-patterns',
    scenario: 'The identity dashboard shows failures spread across several staff accounts from one unfamiliar host.',
    records: [['Field','Observation'],['Device','One unfamiliar workstation'],['Logons','24 accounts each fail once'],['Approvals','No matching test window']],
    check: question('What is the useful first finding?', ['Every account is compromised','The pattern may indicate password spraying and merits investigation','An administrator installed a new app'],1,'The pattern is consistent with spraying. Check identity and endpoint records before claiming a specific attack or outcome.')
  },
  {
    title: 'Two hosts, one logon ID', topic: 'Windows evidence', route: 'windows-elevation-verification',
    scenario: 'Two log records have the same hexadecimal logon ID. Check for enough context before linking them.',
    records: [['Host','Observed event'],['UTIL-A','4624 · logon 0x42 · Casey'],['UTIL-B','4672 · logon 0x42 · Pat']],
    check: question('Do these prove Casey received elevated privileges on UTIL-A?', ['Yes, identical numbers are global','Yes, every successful logon is elevated','No, the events are from different hosts and users'],2,'Match host, logon identifier, and relevant identity before combining Windows events.')
  },
  {
    title: 'Who can edit the scheduled job?', topic: 'Linux permissions', route: 'linux-cron-audit',
    scenario: 'A scheduled reporting job runs as root. Check the trust boundary between its run identity and the files it uses.',
    records: [['Field','Observation'],['Run identity','Root'],['Script permissions','Trainee group can edit'],['Business policy','Only the reporting team may change the job']],
    check: question('What is the specific permission issue?', ['Trainees can edit a dependency used by root','The job has an approved schedule','Only the reporting team can read it'],0,'Restrict the script to approved writers and verify that scheduled reporting still works.')
  },
  {
    title: 'Which host links the two segments?', topic: 'Lateral movement', route: 'lateral-segment-map',
    scenario: 'A saved flow export contains two allowed connections. Match a destination in one record with the source in another.',
    records: [['Flow','Observation'],['F1','Employee → REPORT allowed'],['F2','REPORT → BACKUP allowed'],['F3','Employee → BACKUP denied']],
    check: question('Which device is the possible intermediate host?', ['Employee','REPORT','BACKUP'],1,'REPORT participates in both observed legs. Target logons can help verify how the path was used.')
  },
  {
    title: 'A ticket request is one clue', topic: 'Active Directory', route: 'ad-kerberos-flow',
    scenario: 'A domain controller records a service-ticket request. The application’s own access log is absent from the export.',
    records: [['Evidence','Observation'],['Windows event 4769','Service ticket requested for reporting'],['Application log','Unavailable in this excerpt']],
    check: question('What can you confirm?', ['A service ticket was requested','The user edited a report','A password was recovered'],0,'The event establishes the ticket request. Application access and its outcome need their own evidence.')
  },
  {
    title: 'The quiet change after a busy hour', topic: 'Network detection', route: 'defense-traffic-patterns',
    scenario: 'A managed audit host made a large burst of connections. A staff device contacted a few unfamiliar internal destinations every hour.',
    records: [['Source','Observation'],['AUDIT-01','Large burst during approved inventory window'],['STAFF-07','Sparse, unusual traffic without a matching change record']],
    check: question('How should you investigate the quieter activity?', ['Ignore it because the packet count is low','Disable network monitoring during audits','Group STAFF-07 events over a longer window and compare with baseline'],2,'Longer aggregation can reveal a pattern. Use endpoint and change records to interpret it.')
  },
  {
    title: 'Was the file actually opened?', topic: 'Evidence scope', route: 'capstone',
    scenario: 'A packet reached a file server through an overly broad firewall rule. The capture ends before the application exchanges any messages.',
    records: [['Record','Observation'],['Packet capture','TCP handshake completed'],['File audit','No file operation in the supplied excerpt']],
    check: question('Which statement fits the evidence?', ['The guest downloaded a file','The guest reached the TCP service; file access is unverified','The guest gained administrator rights'],1,'Network reachability is not evidence of an authorized file operation.')
  },
  {
    title: 'Put the first event in the timeline', topic: 'Incident response', route: 'ctf-initial-access',
    scenario: 'Two sources agree that an unfamiliar vendor device reached the network. You have no evidence from before that window.',
    records: [['Time','Observation'],['08:11','VPN success'],['08:12','Matching successful session on target']],
    check: question('How should you describe this entry?', ['The earliest corroborated access observed in these records','The exact start of the whole incident is proven','There was no successful session'],0,'Record the earliest supported event and make the evidence window explicit.')
  }
];

// Optional date-specific cases use YYYY-MM-DD keys in Asia/Kolkata.
// Leave previously published date entries intact when adding a new case.
const datedChallenges = {
  '2026-12-10': {
    title: 'The alert with two clocks', topic: 'Network logs', route: 'defense-network-logging',
    scenario: 'Northstar Studio uses two dashboards to watch connections to its file server. One shows India Standard Time (IST) and the other shows Coordinated Universal Time (UTC). IST is 5 hours and 30 minutes ahead of UTC. Both dashboards include a shared session ID, a label for the connection.',
    records: [
      ['Source', 'Recorded time', 'Session ID', 'Observation'],
      ['Firewall', '10 Dec, 09:05 IST', 'NS-041', 'Employee laptop connection allowed'],
      ['File server', '10 Dec, 03:35 UTC', 'NS-041', 'Connection accepted']
    ],
    check: question('What is the best way to put these records in the incident timeline?',
      ['Link them as two observations of one connection', 'Put the file server entry 5 hours and 30 minutes earlier', 'Record them as two separate connections'],
      0, 'Add 5 hours and 30 minutes to 03:35 UTC to get 09:05 IST. The matching session ID links the two records. They show a connection, while a separate file-access record would establish whether a file was opened.')
  },
  '2026-12-11': {
    title: 'The file server kept its name', topic: 'DNS troubleshooting', route: 'dhcp-dns',
    scenario: 'Northstar Studio moved its file service to a replacement server overnight. Employees still use the same name, files.northstar.test, but their laptops now time out. The help desk compares the approved move with the office Domain Name System (DNS) answer. An A record maps a name to an IPv4 address.',
    records: [
      ['Evidence', 'Observation'],
      ['Approved move', 'Old server 192.168.20.45 retired. Replacement server 192.168.20.50 is active.'],
      ['Office DNS answer', 'files.northstar.test A record still returns 192.168.20.45.'],
      ['Employee laptop', 'The approved service check succeeds at 192.168.20.50.']
    ],
    check: question('What should the help desk ask the DNS team to do first?',
      ['Open more firewall ports to the old address', 'Confirm the intended address, correct the A record, and retest by name', 'Change the default gateway on every employee laptop'],
      1, 'The replacement answers from the employee laptop, while DNS still points the name to the retired server. Verify the approved address, correct the old record, and retest the name after any cached answer expires.')
  },
  '2026-12-12': {
    title: 'The new laptops got no lease', topic: 'DHCP troubleshooting', route: 'dhcp-dns',
    scenario: 'Northstar Studio connects a group of loaner laptops to the employee network. Existing laptops still work, but the new laptops never receive an address. Dynamic Host Configuration Protocol (DHCP) lends addresses from a configured pool. A lease records which device can use an address and for how long.',
    records: [
      ['Evidence', 'Observation'],
      ['Loaner laptop', 'Sends a request to discover a DHCP server. No address is offered.'],
      ['DHCP service log', 'Request arrived from the employee network. No free addresses in the employee pool.'],
      ['Employee pool summary', '20 of 20 addresses have active leases.']
    ],
    check: question('Which response addresses the evidence without disrupting connected employees?',
      ['Change the DNS server on the loaner laptops', 'Clear every active lease so the loaners can connect', 'Ask the network team to review pool capacity and verify that any added addresses are unused and in the employee subnet'],
      2, 'The service received the request, but every address in the configured pool is leased. Check which addresses are available before expanding the pool. Clearing current leases risks offering addresses that connected devices still use.')
  },
  '2026-12-13': {
    title: 'The silent switch dashboard', topic: 'Network monitoring', route: 'snmp-reports',
    scenario: 'Northstar Studio uses Simple Network Management Protocol (SNMP) to read switch health. Its monitoring dashboard stopped updating after the monitoring server changed address. The network team has approved the new monitoring server as the only source allowed to read the switch health data.',
    records: [
      ['Evidence', 'Observation'],
      ['Switch status checked by network team', 'Uplink is up; employees can reach the file server.'],
      ['Monitoring dashboard', 'Last successful update was 08:55; later requests timed out.'],
      ['Management firewall log', 'Requests from the approved new monitoring address 192.168.20.60 to the switch SNMP service were denied.'],
      ['Approved access policy', 'Permit the new monitoring server to read switch health; deny other sources.']
    ],
    check: question('Which action best restores monitoring while preserving the access policy?',
      ['Report that the switch is offline', 'Ask the network team to update the narrow monitoring rule and verify fresh readings from the approved server', 'Allow every network segment to access the switch SNMP service'],
      1, 'The switch is carrying traffic, but the monitoring requests are blocked. A scoped rule for the approved source restores the management path while keeping unrelated devices excluded. Verify the dashboard receives fresh data and an unapproved source remains blocked.')
  },
  '2026-12-14': {
    title: 'The administrator pass that expired', topic: 'Least privilege', route: 'windows-architecture',
    scenario: 'Northstar Studio gave a help desk technician temporary administrator rights on one Windows workstation during an approved repair. The repair is complete. Least privilege means giving people only the access needed for their current work. An access token describes the permissions available to a running process.',
    records: [
      ['Evidence', 'Observation'],
      ['Repair ticket', 'Local administrator access on UTIL-01 approved until 10:00. Work completed and ticket closed.'],
      ['11:00 account inventory', 'The technician is still a member of the local Administrators group on UTIL-01.'],
      ['11:02 process record', 'The technician runs an ordinary text editor with a standard access token.']
    ],
    check: question('Which finding and response are best supported?',
      ['The temporary group membership is overdue for removal; ask the authorized team to remove it and verify effective access, including existing sessions', 'The text editor proves the technician used domain administrator rights', 'The standard access token proves that the temporary group membership has already been removed'],
      0, 'The inventory shows the temporary membership is still present after its approval expired. The editor used a standard token, so that record does not establish elevated activity. Remove the expired access through the approved process and verify effective permissions because existing sessions can retain earlier tokens.')
  },
  '2026-12-15': {
    title: 'The address that changed owners', topic: 'Incident evidence', route: 'defense-network-logging',
    scenario: 'A Northstar Studio analyst reviews a morning firewall alert using the current device inventory. Employee laptops receive temporary IPv4 addresses from Dynamic Host Configuration Protocol (DHCP). Addresses can be reassigned when a lease ends, so the analyst also checks the historical lease records. All timestamps use India Standard Time.',
    records: [
      ['Evidence', 'Observation'],
      ['09:10 firewall alert', 'Source 192.168.10.42 contacted a restricted management service; firewall denied the connection.'],
      ['08:00-10:00 DHCP lease', '192.168.10.42 assigned to employee laptop STAFF-12.'],
      ['10:30-14:30 DHCP lease', '192.168.10.42 assigned to loaner laptop LOAN-03.'],
      ['11:00 current inventory', 'LOAN-03 uses 192.168.10.42.']
    ],
    check: question('Which device should the analyst investigate first for the 09:10 alert?',
      ['LOAN-03, because it currently uses the address', 'STAFF-12, because its lease covers the alert time; verify with endpoint records before attributing activity to a user', 'Both laptops are confirmed compromised'],
      1, 'The historical lease links the source address to STAFF-12 at 09:10. LOAN-03 received it later. Correlate the lease with device and endpoint logs to confirm the attribution. A denied connection by itself does not prove compromise or identify the person who initiated it.')
  },
  '2026-12-16': {
    title: 'The transfer marked complete', topic: 'Secure file transfer', route: 'service-ftp-exposure',
    scenario: 'Northstar Studio sends internal payroll summaries to a trusted processing partner. A review discovers that the legacy transfer job uses conventional File Transfer Protocol (FTP), which does not encrypt credentials or file contents by itself. The approved replacement uses the SSH File Transfer Protocol (SFTP), which protects the transfer through Secure Shell (SSH).',
    records: [
      ['Evidence', 'Observation'],
      ['Data classification', 'Payroll summaries are confidential. Transfer policy requires encryption in transit.'],
      ['Legacy job configuration', 'Conventional FTP; no encrypted tunnel configured.'],
      ['Transfer audit', 'Payroll summary delivered successfully to the approved partner.'],
      ['Approved replacement', 'SFTP endpoint verified by the network team; partner supports it.']
    ],
    check: question('What is the most appropriate finding and follow-up?',
      ['Close the review because the transfer completed successfully', 'Report confirmed credential theft based only on the protocol name', 'Report the encryption-policy violation, coordinate migration to the approved SFTP service, and assess prior exposure'],
      2, 'Successful delivery establishes that the transfer completed. Conventional FTP risks exposing credentials and contents in transit, but the records do not establish interception. Use the approved encrypted service, verify the replacement transfer and permissions, and review whether earlier credentials or files may have been exposed.')
  },
  '2026-12-17': {
    title: 'The sign-in that stopped at the second factor', topic: 'Sign-in triage', route: 'auth-mechanisms',
    scenario: 'A Northstar Studio employee reports an unexpected sign-in prompt. The identity service requires multi-factor authentication (MFA), which checks more than one kind of proof before granting access. The analyst reviews three records for the same sign-in attempt.',
    records: [
      ['Evidence', 'Observation'],
      ['09:12 password check', 'Attempt A-17: correct password accepted from an unfamiliar device.'],
      ['09:12 MFA check', 'Attempt A-17: employee rejected the prompt.'],
      ['09:12 final sign-in result', 'Attempt A-17: access denied. No session started for this attempt.']
    ],
    check: question('What should the analyst record and investigate?',
      ['The password was accepted and this attempt was blocked at MFA. Investigate possible password exposure and check for other sign-ins.', 'The password check proves the device opened a session.', 'Close the alert because the final sign-in failed.'],
      0, 'The final result shows this attempt never opened a session. The accepted password makes possible credential exposure worth investigating. Review other sign-in events for the account and follow the approved response process.')
  },
  '2026-12-18': {
    title: 'The desk on the guest network', topic: 'Network segmentation', route: 'vlan',
    scenario: 'A Northstar Studio employee moves to a new desk. Their managed laptop connects by cable and can browse the web, but it cannot reach the internal file server. A virtual local area network (VLAN) groups connected devices into a logical network. Northstar separates the employee and guest VLANs and blocks guest access to the file server.',
    records: [
      ['Evidence', 'Observation'],
      ['Laptop at the new desk', 'Wi-Fi is off. The wired connection has address 192.168.30.24.'],
      ['Switch inventory', 'The new desk jack maps to a switch port assigned to the guest VLAN.'],
      ['Approved desk assignment', 'The new desk is assigned to managed employee devices.'],
      ['Firewall log', 'Guest network to internal file server blocked by policy.']
    ],
    check: question('What should the help desk ask the network team to correct?',
      ['Allow the guest VLAN to reach the file server.', 'Verify the jack and device assignment, then move that switch port to the approved employee VLAN and retest access.', 'Restart the file server because the laptop can still browse the web.'],
      1, 'The wired port puts the laptop on the guest network, and the firewall applies the expected guest restriction. After the network team verifies and corrects the port assignment, confirm the laptop gets an employee-network address and reaches the file server. Check that guest access remains blocked.')
  },
  '2026-12-19': {
    title: 'The connection worked, but the print job did not', topic: 'Connection and access troubleshooting', route: 'tcp-states',
    scenario: 'A Northstar Studio employee can load the office print portal, but the portal refuses a print job. The help desk compares a saved Transmission Control Protocol (TCP) trace with the portal log. A TCP handshake establishes a network connection. The portal then decides whether the signed-in account can use the selected print queue.',
    records: [
      ['Evidence', 'Observation'],
      ['Saved trace from the employee laptop', 'The laptop and print portal complete the TCP handshake.'],
      ['Print portal response', 'Request P-19 received HTTP 403 (Forbidden).'],
      ['Portal log for P-19', 'Employee signed in. Submission denied because the account lacks permission for the Design queue.'],
      ['Access policy', 'The Design queue is limited to approved accounts.']
    ],
    check: question('Which follow-up matches the evidence and the access policy?',
      ['Ask the firewall team to open another port.', 'Give the employee an administrator account to submit the job.', 'Check whether the employee is approved for the Design queue and route the request to the queue owner.'],
      2, 'The handshake and portal response show the connection worked. The matching portal log places the denial at the queue permission check. The queue owner can verify eligibility and grant the required access through the normal approval process.')
  },
  '2026-12-20': {
    title: 'The missing thirty minutes', topic: 'Log coverage', route: 'defense-network-logging',
    scenario: 'Northstar Studio forwards firewall events to a central log dashboard. During an incident review, the dashboard shows an empty half hour for one firewall. The analyst compares the dashboard, the forwarding status, and records stored on that firewall.',
    records: [
      ['Evidence', 'Observation'],
      ['Central dashboard', 'No events from FW-02 between 10:00 and 10:30. Other firewalls still report events.'],
      ['FW-02 forwarding status', 'Disconnected from the central collector at 10:00. Connection restored at 10:30.'],
      ['FW-02 local log', 'Several traffic decisions recorded during the gap, including a denied guest connection at 10:12.']
    ],
    check: question('What should the analyst record and do next?',
      ['Document the central logging gap, use the available local records to review that period, and verify forwarding has resumed.', 'Treat the empty dashboard as evidence that no traffic reached FW-02.', 'Assume every firewall stopped logging during the gap.'],
      0, 'Local records show FW-02 continued recording traffic decisions during the forwarding outage. Use those records to review the missing period. If delayed events arrive later, use the original event times to place them in the timeline. Verify that new FW-02 events are appearing in the dashboard.')
  },
  '2026-12-21': {
    title: 'The backup with an extra destination', topic: 'Network alert triage', route: 'defense-traffic-patterns',
    scenario: 'Northstar Studio runs an approved nightly backup. During the usual backup window, a traffic alert shows the file server sending data to two destinations. A network flow record summarizes which systems communicated, when, and how much data was transferred.',
    records: [
      ['Evidence', 'Observation'],
      ['Approved backup schedule', '02:00 to 02:30. FILE-01 may send backups to BACKUP-01 only.'],
      ['02:05 flow record', 'FILE-01 to BACKUP-01, 8 GB sent.'],
      ['02:09 flow record', 'FILE-01 to REPORT-02, 300 MB sent.'],
      ['Change register', 'No approved change adds REPORT-02 as a backup destination.']
    ],
    check: question('What should the analyst investigate first?',
      ['Close the alert because both transfers occurred during the backup window.', 'Investigate the transfer to REPORT-02. Check FILE-01 job and endpoint logs to identify the process and verify its purpose.', 'Report that the 8 GB transfer proves confidential files were stolen.'],
      1, 'The flow to BACKUP-01 matches the approved source, destination, and time window. The flow to REPORT-02 falls outside the approved destination list even though it was smaller. A flow record gives direction and volume. Check the job and endpoint logs to learn which process initiated the transfer and what it did.')
  },
  '2026-12-22': {
    title: 'The access that followed a team transfer', topic: 'Group access review', route: 'ad-directory-inventory',
    scenario: 'A Northstar Studio employee named Mira moved from Design to Support. The approved transfer ticket says Mira should keep Support access and lose permission to edit Design reports. A nested group is a group that belongs to another group. Its members can inherit permissions through that relationship.',
    records: [
      ['Evidence', 'Observation'],
      ['Directory membership for Mira', 'Support-Staff and Design-Staff.'],
      ['Nested group membership', 'Design-Staff is a member of Design-Report-Editors.'],
      ['Design report permissions', 'Design-Report-Editors can edit. A permission review confirms Mira can still edit.'],
      ['Approved role review', 'Design staff still need edit access. Mira no longer needs Design-Staff membership.']
    ],
    check: question('Which change removes the outdated access while preserving the approved access?',
      ['Remove edit permission from Design-Report-Editors for everyone.', 'Remove Mira from Support-Staff and keep her Design-Staff membership.', 'Ask the directory team to remove Mira from Design-Staff, then verify her Design edit access is gone and her Support access still works.'],
      2, 'Mira inherits Design edit access through Design-Staff and Design-Report-Editors. Removing her old team membership addresses that path. Verify the effective permissions afterward so any other path to the same access can be found.')
  },
  '2026-12-23': {
    title: 'The installed update that still needed a restart', topic: 'Patch verification', route: 'inventory-review',
    scenario: 'Northstar Studio installs a security update for its internal reporting service. The installer marks the job complete. Before closing the ticket, the support team compares the version installed on disk with the version of the process currently handling requests.',
    records: [
      ['Evidence', 'Observation'],
      ['09:00 installation log', 'Reporting Service 4.2 installed on REPORT-02.'],
      ['09:08 local service inventory', 'The running Reporting Service process is version 4.1 and started before the update.'],
      ['Update notes', 'Restart the service to load version 4.2.'],
      ['Maintenance ticket', 'Approved service restart at 12:00. Run a sample report afterward.']
    ],
    check: question('What should the support team do before closing the update ticket?',
      ['Close the ticket when the installer reports success.', 'Restart the service in the approved window, verify that version 4.2 is running, and check that a sample report completes.', 'Mark 4.2 as running because it appears in the installed package list.'],
      1, 'The installed version shows what is on disk. The running process shows what handles requests now. The approved restart loads the update. Verify both the active version and a sample report so the ticket records the fix and the service check.')
  },
  '2026-12-24': {
    title: 'The scheduled job that missed the password change', topic: 'Sign-in alert triage', route: 'credential-patterns',
    scenario: 'Northstar Studio changes the password for a service account, an identity used by an automated task. Soon after, repeated failed sign-ins trigger an alert. The analyst compares the identity log with the schedule and configuration of the report export job.',
    records: [
      ['Evidence', 'Observation'],
      ['09:00 change ticket', 'Password changed for the report export service account.'],
      ['09:05, 09:10 and 09:15 identity log', 'The same account fails to sign in from REPORT-02 with an invalid password.'],
      ['REPORT-02 job log', 'The approved export job retries at those same times. Its configuration still points to the previous credential version.'],
      ['Sign-in review', 'The reviewed interval shows no successful sign-ins for this account.']
    ],
    check: question('Which next step best addresses the evidence?',
      ['Disable account lockouts so the failed sign-ins can continue.', 'Ask the job owner to update its approved credential reference, verify the next export and check that the failures stop.', 'Declare a confirmed account takeover because the sign-in attempts repeated.'],
      1, 'The failed sign-ins match the job retries, and the configuration points to the previous credential version. Coordinate the update through the approved process and verify a successful export and the end of the failures. Investigate any failures that continue or appear from other devices.')
  },
  '2026-12-25': {
    title: 'The lookup and the blocked connection', topic: 'DNS alert triage', route: 'defense-network-logging',
    scenario: 'A Northstar Studio analyst sees an alert for an unfamiliar domain. The Domain Name System (DNS) translates domain names into addresses. The analyst compares records from the employee laptop, the DNS server, and the firewall to see what happened after the lookup.',
    records: [
      ['Evidence', 'Observation'],
      ['14:02 DNS log', 'STAFF-21 looked up updates.example.test. DNS returned 203.0.113.42.'],
      ['14:02 laptop event', 'The managed updater on STAFF-21 tried to connect to 203.0.113.42.'],
      ['14:02 firewall log', 'FW-01 denied the matching connection attempt from STAFF-21.']
    ],
    check: question('What is the most accurate finding for these records?',
      ['A successful DNS lookup proves that the updater downloaded a file.', 'The firewall denial proves that the laptop was already compromised.', 'DNS resolved the name and the updater tried to connect. The firewall denied this attempt. Check whether the destination is approved for the updater.'],
      2, 'The DNS reply supplies an address. The laptop event identifies the process that tried to use it, and the firewall log records the denial. These records support a blocked attempt. Review the updater configuration and approved destinations before deciding how to respond.')
  },
  '2026-12-26': {
    title: 'The workstation that could only reach its neighbours', topic: 'Default gateway troubleshooting', route: 'lesson',
    scenario: 'A Northstar Studio workstation can reach a neighbour on the employee network but cannot reach the internal file server. A default gateway is the router a device uses to reach destinations outside its own subnet when no more specific route applies. The help desk compares the workstation configuration with the approved network settings.',
    records: [
      ['Evidence', 'Observation'],
      ['Affected workstation', 'Address 192.168.10.24/24. Static default gateway 192.168.10.254.'],
      ['Approved employee network', 'Subnet 192.168.10.0/24. The active gateway is 192.168.10.1. The old gateway at 192.168.10.254 was retired.'],
      ['Affected workstation checks', 'A peer at 192.168.10.25 replies. The file service at 192.168.20.50 times out when tested by address.'],
      ['Neighbouring workstation', 'Uses 192.168.10.1 as its gateway and can reach the file service.']
    ],
    check: question('What should the help desk ask the workstation owner to correct first?',
      ['Apply the approved default gateway to the affected workstation, then retest access to the file service.', 'Replace the file server DNS record.', 'Open the file service to every network segment.'],
      0, 'The peer is on the same subnet, so its traffic can stay local. The file server is on another subnet, and the affected workstation still uses the retired gateway. Correct the workstation setting and verify the original file-service test by address.')
  },
  '2026-12-27': {
    title: 'The report that too many accounts could read', topic: 'Linux file permissions', route: 'linux-identity-audit',
    scenario: 'Northstar Studio stores a confidential report on a Linux server. An internal review checks who can read it. Linux file permissions distinguish the owner, the assigned group, and other accounts. Northstar wants the report owner and Finance reviewers to retain their approved access.',
    records: [
      ['Evidence', 'Observation'],
      ['Report access policy', 'The report owner can update the file. Finance reviewers can read it. Other accounts should have no access.'],
      ['File permissions', 'Owner: read and write. Finance group: read. Other accounts: read.'],
      ['Approved access check', 'A Finance test account and a test account outside Finance can both read the file.']
    ],
    check: question('Which correction and verification best match the policy?',
      ['Remove Finance read access and leave the permission for other accounts.', 'Remove read permission for other accounts. Then verify Finance can still read and the account outside Finance is denied.', 'Keep the current permissions because only the owner can write.'],
      1, 'The extra read permission exposes the report to accounts outside Finance. Removing that permission addresses the confirmed gap while keeping the approved owner and group permissions. Verify both allowed and denied access after the change.')
  }
};
