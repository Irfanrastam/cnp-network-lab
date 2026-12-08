'use strict';

const topicLessons = {
  3: [
    {
      route: 'service-shell-evidence', title: 'Follow the service-to-shell evidence', refs: ['audit', 'captures'],
      objective: 'Distinguish service discovery, initial execution, and activity after access by reading three records.',
      example: 'An exposed service is like an unlocked door. A process record can show that something ran on the other side, and a separate audit record can show what it did next.',
      terms: [
        ['Evidence across the stages', 'Reconnaissance finds reachable systems. Enumeration describes their services. Exploitation abuses a weakness. Shell activity and later actions require their own evidence. Reaching a port alone establishes only reachability.'],
        ['Connection direction', 'In a reverse-shell pattern, the affected host initiates an outbound connection. In a bind-shell pattern, a listener accepts an inbound connection. A network connection without a matching interpreter process can have an ordinary explanation.'],
        ['Interactive and non-interactive activity', 'An interactive terminal keeps a conversation open. A non-interactive process can run a task without one. Session stabilization describes improving interactivity. From prepared records, look for a terminal allocation or a change in process behavior.']
      ],
      hint: 'Find the record that links a process and a connection to the same host.',
      lab: [evidenceQuestion([['Record','Prepared evidence'],['S01','Web service accepts ordinary incoming requests'],['S02','Web worker starts a command interpreter'],['S03','That interpreter opens an unexpected outbound connection']], 'Which reading best fits S02 and S03?', ['The host is waiting for a bind shell','The process activity supports a reverse-shell hypothesis','The records prove a file was stolen'],1,'An interpreter and unexpected outbound connection support the hypothesis. File access requires separate evidence.')],
      quiz: [
        question('What does a reachable port establish?', ['A reachable service path','A confirmed exploit','Administrator access'],0,'The existence of a reachable service says nothing by itself about execution or privileges.'),
        question('Which record helps distinguish interactive from non-interactive activity?', ['A device label','A terminal allocation record','A subnet nickname'],1,'Terminal allocation adds evidence about how the process could be used.'),
        question('What evidence supports a post-access file change?', ['An initial service banner','An open port','A correlated file audit record'],2,'File audit evidence can establish a specific action after access.')
      ],
      takeaway: 'Treat reachability, execution, and later activity as separate claims.'
    },
    {
      route: 'service-smb-policy', title: 'Audit file-sharing permissions', refs: ['smb', 'audit'],
      objective: 'Compare SMB share access and file permissions against a business policy.',
      example: 'The share is the doorway to a project room. Permissions on individual files determine what a person who gets inside can open or change.',
      terms: [
        ['SMB and file access', 'Server Message Block (SMB) is a network file-sharing protocol. A share name can be visible even though the current user cannot read a particular file.'],
        ['Effective permissions', 'A network file operation has to pass both the share and the file-system access checks. Review the group memberships and any explicit restrictions at both layers.'],
        ['Permission repair', 'Use a named group for approved staff, then verify that expected users can still work and guest users cannot perform the restricted operation.']
      ],
      hint: 'Check the requested operation and the policy for the exact folder.',
      lab: [evidenceQuestion([['Record','Prepared evidence'],['Policy','Design documents may be read by Reviewers and edited by Designers'],['Effective access','Reviewers can read and edit the project folder']], 'What is the specific policy gap?', ['Reviewers can edit files they should only be able to read','The folder exists','Designers have a role'],0,'Reviewers should retain read access, while unnecessary edit rights are removed.')],
      quiz: [
        question('What does share visibility prove?', ['Every file can be edited','The share is visible in that user context','Every guest can read a file'],1,'Share discovery and permission to use its contents are distinct.'),
        question('What should an access review compare?', ['Only server names','Only the share label','Share and file permissions plus group membership'],2,'Effective access depends on the combined checks.'),
        question('Which retest best proves the fix?', ['Reviewer can read but cannot edit, and Designer can edit','Administrator can still browse every folder','The share is renamed'],0,'Test both the restricted and intended actions.')
      ],
      takeaway: 'Audit the actual operation each role can perform.'
    },
    {
      route: 'service-ftp-exposure', title: 'Review anonymous FTP exposure', refs: ['audit', 'segmentation'],
      objective: 'Decide whether anonymous file access matches the intended folder and operation.',
      example: 'A public brochure rack should expose brochures. It should not also give visitors a way to replace brochures or open the staff filing cabinet.',
      terms: [
        ['FTP and anonymous access', 'File Transfer Protocol (FTP) transfers files. Anonymous access allows some operations without a personal account. A public read-only directory can be legitimate.'],
        ['Write access and scope', 'Uploading or replacing content has a different effect from reading. An anonymous upload area deserves review for directory isolation, retention, and who can retrieve the files.'],
        ['Protection and evidence', 'Conventional FTP lacks built-in encryption. Review whether an approved encrypted transfer service fits the workflow and confirm what was actually transferred in the service logs.']
      ],
      hint: 'Read, list, upload, and delete are different operations.',
      lab: [evidenceQuestion([['Record','Prepared evidence'],['Policy','Visitors may download public handouts only'],['FTP audit','Anonymous session writes into the published handouts folder']], 'What should change first?', ['Disable reading of every public handout','Allow anonymous editing everywhere','Remove anonymous write access to the published folder'],2,'The write crosses the stated boundary. Preserve intended reads and verify the change with the approved test account.')],
      quiz: [
        question('What is anonymous access?', ['Access without an individual account','Permission to edit every file','An encrypted connection'],0,'Anonymous access describes identity, not operation or transport protection.'),
        question('How do you distinguish a permitted read from an upload?', ['Look only at the hostname','Review the recorded operation and path','Read the folder’s colour'],1,'The operation and path show what the session attempted or completed.'),
        question('What must an approved replacement preserve?', ['Every legacy permission','An anonymous write area','The required transfer workflow and access boundaries'],2,'Preserve legitimate access while correcting unnecessary exposure.')
      ],
      takeaway: 'Describe anonymous exposure in terms of who can do what to which folder.'
    },
    {
      route: 'service-ssh-signins', title: 'Assess weak SSH authentication', refs: ['password-policy', 'privileged', 'audit'],
      objective: 'Review prepared SSH sign-in and configuration records and choose a scoped hardening measure.',
      example: 'Northstar lets support staff manage a Linux appliance remotely. The secure channel protects the session in transit, while the sign-in policy determines who may use it.',
      terms: [
        ['Secure Shell', 'Secure Shell (SSH) protects remote sessions in transit. Encryption does not make a shared or guessable password strong.'],
        ['Authentication policy', 'Review approved account and source restrictions, key management, and whether a passwordless or stronger authentication policy suits the environment. Validate business access before retiring a legacy method.'],
        ['Sign-in evidence', 'Compare successful and failed sign-ins with the source device, identity, timing, and normal administrative path.']
      ],
      hint: 'Use the record to separate the method in use from proof of misuse.',
      lab: [evidenceQuestion([['Record','Prepared evidence'],['SSH policy','Named support accounts from the management segment only'],['Configuration','One shared password account allowed from staff networks'],['Inventory','Named support accounts already work through the management host']], 'Which change fits the approved workflow?', ['Restrict SSH to approved sources and retire the shared account','Turn off all network logging','Allow the shared account from guest Wi-Fi'],0,'The approved workflow already exists. Scope restriction to the management path and named users, then verify support access.')],
      quiz: [
        question('Does SSH encryption strengthen a weak password?', ['Always','No. Transport protection and authentication are separate','Only on weekends'],1,'An encrypted session can still be accessed with weak or shared credentials.'),
        question('What context helps triage an unusual successful logon?', ['The device colour','The app icon','Account, source, time, and normal management path'],2,'These fields help assess whether the recorded access was expected.'),
        question('What should a hardening change preserve?', ['Approved administrators can still connect','Every anonymous account','An insecure shared workflow'],0,'Verify the intended path works after closing the excess access.')
      ],
      takeaway: 'Protect authentication, restrict reachability, and review the records together.'
    }
  ],
  4: [
    {
      route: 'auth-mechanisms', title: 'Compare how systems authenticate', refs: ['ad', 'logon'],
      objective: 'Distinguish passwords, Kerberos tickets, NTLM challenges, and additional factors.',
      example: 'A password is one piece of proof. A service ticket is issued by a trusted authority. A second factor supplies another kind of proof, such as possession of a registered security key.',
      terms: [
        ['Authentication and authorization', 'Authentication establishes an identity. Authorization applies permissions to that identity. Successful sign-in does not imply administrator rights.'],
        ['Kerberos and NTLM', 'Kerberos relies on tickets from a trusted authority. NT LAN Manager (NTLM) uses a challenge and response. Record the mechanism shown by the log before deciding what it proves.'],
        ['Multi-factor authentication', 'Multi-factor authentication (MFA) combines different categories of proof. A password and a second password still count as one category.']
      ],
      hint: 'Start with the authentication method recorded, then verify the separate permissions.',
      lab: [evidenceQuestion([['Event','Prepared evidence'],['A1','Employee enters a password and approves a registered hardware key'],['A2','File service grants read-only access']], 'What does A2 describe?', ['Authorization','Password handling','An NTLM challenge'],0,'A2 describes which operation the authenticated identity may perform.')],
      quiz: [
        question('What does Kerberos use to authenticate to services?', ['Service tickets','Only a DNS name','A network cable'],0,'A client presents a service ticket to a service.'),
        question('What makes MFA multi-factor?', ['Two passwords','Different categories of proof','Two windows'],1,'The factors must represent different categories.'),
        question('What should you verify after a successful logon?', ['Whether every user became admin','Only the account name length','What permissions and actions are supported by the records'],2,'The logon establishes a session, not its complete authority.')
      ],
      takeaway: 'Identify the mechanism, then separately verify permission and impact.'
    },
    {
      route: 'credential-patterns', title: 'Recognize credential-abuse patterns and weak policies', refs: ['logon', 'password-policy', 'privileged'],
      objective: 'Compare prepared sign-in patterns and identify a password policy gap.',
      example: 'Repeated attempts against one account look different from a burst of single failures spread across an entire team. Either can have a legitimate explanation, so baseline matters.',
      terms: [
        ['Guessing, spraying, and stuffing', 'Guessing can concentrate on an account. Password spraying distributes failures across accounts. Credential stuffing reuses known username and password pairs. Logs suggest patterns without proving the exact source of the secret.'],
        ['Policy review', 'Check whether common or breached passwords are blocked, reset workflows are verified, and privileged identities have distinct credentials. Confirm policy in effect rather than relying on a written document alone.'],
        ['Context and response', 'Check affected identities, devices, and time windows. Review any successful sign-ins nearby before deciding whether account misuse is confirmed.']
      ],
      hint: 'Count distinct accounts and compare them with the same source and time window.',
      lab: [evidenceQuestion([['Record','Observation'],['P1','27 different accounts fail once from one device'],['P2','No matching approved test'],['P3','Common-password blocklist is disabled']], 'What is the best defensible finding?', ['Every account is compromised','Possible spraying plus a verified weak-policy finding','No action is useful unless every attempt succeeds'],1,'The pattern warrants review. The disabled blocklist is independently supported by policy evidence.')],
      quiz: [
        question('Which observation suggests possible password spraying?', ['Brief failures across many accounts','One user changes their picture','An approved backup runs'],0,'The broad distribution of failures is a clue, not proof.'),
        question('What distinguishes stuffing as a concept?', ['Uses a packet capture only','Reuses previously exposed credential pairs','Always targets one local service'],1,'Credential stuffing involves pairs known from another exposure.'),
        question('Which evidence verifies a policy gap?', ['A guess about user habits','The name of the security team','The effective credential policy'],2,'Review the settings actually applied to the relevant users.')
      ],
      takeaway: 'Report the observed pattern and the independently verified policy weakness.'
    },
    {
      route: 'ntlm-case-review', title: 'Interpret NTLM and pass-the-hash evidence', refs: ['logon', 'privileged'],
      objective: 'Tell apart a saved NTLM challenge-response exchange and evidence of hash misuse.',
      example: 'An event log and a prepared packet summary show that a service account authenticated through NTLM. The case asks whether that is enough to identify the attack method.',
      terms: [
        ['Reading a prepared exchange', 'The receiver supplies a challenge and the client returns a response using credential-derived material. The saved response is distinct from both the plaintext password and its stored hash.'],
        ['Pass-the-hash', 'Pass-the-hash describes authentication abuse with stolen password-hash material. A normal-looking NTLM logon is not by itself proof of this mechanism.'],
        ['Corroboration and controls', 'Review target and source context, the account’s normal use, and endpoint evidence. Limit legacy authentication dependencies and manage high-privilege credentials separately.']
      ],
      hint: 'Distinguish the authentication protocol from the source of the credential material.',
      lab: [evidenceQuestion([['Record','Prepared evidence'],['N1','Redacted trace shows challenge and response'],['N2','Successful NTLM logon from a new workstation'],['N3','No source endpoint evidence collected yet']], 'What can you state now?', ['The plaintext password was captured','NTLM sign-in occurred and the unusual source needs investigation','Hash replay is proven'],1,'Neither the redacted exchange nor the success event identifies the exact credential material used.')],
      quiz: [
        question('Is an NTLM challenge-response the same artifact as a stored password hash?', ['Yes','No','Only when a log file is small'],1,'They serve different roles and must be identified separately.'),
        question('What is a useful next evidence source?', ['Correlated source endpoint and target logon records','Unrelated DNS logs only','The building floor plan'],0,'The endpoint and target data can help explain how the identity was used.'),
        question('What reduces the impact of reused administrator secrets?', ['Use one secret everywhere','Disable investigation records','Use distinct managed credentials and restrict logon paths'],2,'Separate credentials and scoped paths limit how far one identity can be reused.')
      ],
      takeaway: 'Describe what the NTLM records establish and which evidence is still needed.'
    }
  ]
};

topicLessons[5] = [
  {
    route: 'windows-architecture', title: 'Windows accounts, access tokens, and elevation', refs: ['sid','privileged'],
    objective: 'Explain the difference between group membership, process authority, and domain-wide permissions.',
    example: 'A technician has an administrator badge, but their everyday apps run with ordinary permissions until a specific task receives an elevated context.',
    terms: [['Security identity','A security identifier (SID) represents a Windows user or group. An access token supplies the identity, groups, and privileges used for a particular process.'],['Elevation boundary','User Account Control (UAC) helps separate everyday sessions from elevated administrative activity. Local administrator and domain administrator privileges apply to different scopes.']],
    hint: 'Check the token for the process that did the work.',
    lab: [evidenceQuestion([['Record','Prepared evidence'],['User inventory','Sam belongs to local Administrators on UTIL-01'],['Process record','Sam’s editor ran with a standard token']], 'What is established for the editor?', ['It was not elevated in this record','It had domain administrator rights','All of Sam’s processes used the same context'],0,'Group membership alone does not establish the token a process actually used.')],
    quiz: [question('What does a Windows token describe?',['A process’s security context','A file path','An IP route'],0,'The token provides identity, groups, and privileges.'),question('Does local administrator imply domain administrator?',['Always','No. The authorizations have different scopes.','Only after a reboot'],1,'Verify local and domain claims separately.'),question('What should an elevation report name?',['Only a display name','Only the port','The host, process, and effective context'],2,'Those fields identify the scope and action.')],
    takeaway: 'Distinguish the account’s role from the current process’s authority.'
  },
  {
    route: 'windows-service-inventory', title: 'Inspect Windows services for vulnerable permissions', refs: ['audit','privileged'],
    objective: 'Read an administrative service inventory and prioritize a permission mismatch.',
    example: 'A repair service runs with a powerful identity. Before changing it, map who owns the program files, who can configure the service, and who requires it.',
    terms: [['Manual inventory','Record the service name, start identity, program location, ownership, and effective permissions. Use an approved read-only export for comparison.'],['Privilege escalation risk','A privileged task that trusts files or configuration changeable by standard users crosses a trust boundary. Confirm effective permissions and the approved baseline before assigning impact.']],
    hint: 'Look for a powerful service with a lower-privilege write path.',
    lab: [evidenceQuestion([['Service','Runs as','Who may edit its configuration'],['Report Sync','Restricted account','Administrators'],['System Repair','LocalSystem','Standard staff']], 'Which service goes first in the permission review?', ['Report Sync','System Repair','Neither'],1,'System Repair combines a powerful identity with excessive modification rights.')],
    quiz: [question('Which fields matter together?',['Run identity and effective modification rights','Service name length','Icon color'],0,'The trust boundary depends on both fields.'),question('Which record confirms risk better?',['A name alone','A verified effective-permissions export','A screenshot of the desktop'],1,'Effective rights establish who can change the dependency.'),question('What should a repair retest?',['Only the service name','Only whether the log exists','Restricted writes are blocked and the service still works'],2,'Test security and availability.')],
    takeaway: 'Document risky dependencies before recommending a narrow permission repair.'
  },
  {
    route: 'windows-elevation-verification', title: 'Verify Windows administrator activity in logs', refs: ['logon','special-logon'],
    objective: 'Correlate Windows logons, assigned privileges, and process evidence without overclaiming.',
    example: 'A security ticket claims a user became administrator. Which record establishes a session, which shows privileges, and which describes a process action?',
    terms: [['Logon and privileges','Event 4624 records a successful logon. Event 4672 records special privileges assigned to a new logon. A successful logon alone does not show an administrative action.'],['Correlating scope','Match host and logon identifier before combining records. To claim a specific administrative operation, look for a related process or audit record and its execution context.']],
    hint: 'Use the host and logon identifier together.',
    lab: [evidenceQuestion([['Source','Prepared record'],['Host A','4624 · logon 0x24 · Riley'],['Host B','4672 · logon 0x24 · Morgan']], 'Can these records establish elevated activity for Riley on Host A?', ['Yes, the number matches','Yes, all 4624 events are privileged','No, the records describe different hosts and users'],2,'A logon identifier needs its host context. These records do not describe the same session.')],
    quiz: [question('What does 4672 record?',['Sensitive privileges assigned to a logon','Any password failure','Every process action'],0,'Assigned privileges and what was actually done are separate.'),question('What connects a privilege record to a specific logon?',['DNS alone','Matching host and logon identifier','Matching timestamps alone'],1,'The matching identifier must be interpreted in the right host context.'),question('Which record supports a specific action?',['Network cable status','A folder name','A correlated process or operation audit'],2,'Use evidence that names the action and its context.')],
    takeaway: 'A good elevation finding names the host, session, process, and evidence for each claim.'
  }
];

topicLessons[6] = [
  {
    route: 'linux-identity-audit', title: 'Linux users, permissions, and root verification', refs: ['linux-creds','privileged'],
    objective: 'Identify who started a process and which user identity governed its access.',
    example: 'A routine job can start under one identity and operate under another effective identity. Reports need to keep those fields separate.',
    terms: [['UID, GID, and permissions','User IDs (UIDs) and group IDs (GIDs) identify accounts and groups. File modes describe read, write, and execute access for owner, group, and others.'],['Root authority','Effective UID 0 identifies root’s process context. The initiating user or login identity adds attribution. It does not explain how privileges were granted by itself.']],
    hint: 'Read the effective UID field.',
    lab: [evidenceQuestion([['Field','Value'],['Originating user','1050'],['Effective UID','0'],['Approval reference','None in the supplied export']], 'What can you confirm?', ['The process used root’s effective identity','The user always signed in as root','The exact cause is known'],0,'The effective UID establishes the process context. The origin and approval need separate investigation.')],
    quiz: [question('Which ID represents a group?',['GID','DNS','PID alone'],0,'GID identifies the applicable group.'),question('What does UID 0 identify?',['A guest VLAN','Root','The hostname'],1,'UID 0 is the root identity.'),question('Which permission lets someone alter a file’s content?',['Read','Execute alone','Write'],2,'Write permission allows changes to file content, subject to system rules.')],
    takeaway: 'Report the process’s effective identity separately from the person or job that started it.'
  },
  {
    route: 'linux-suid-audit', title: 'Review set-user-ID programs', refs: ['linux-creds','audit'],
    objective: 'Identify an unexpected privileged executable and compare it with a baseline.',
    example: 'A signed, approved helper may need elevated rights for one narrow task. A similar-looking untracked helper deserves a closer review.',
    terms: [['Set-user-ID behavior','An executable with the set-user-ID (SUID) bit may run with the file owner’s effective identity, subject to operating-system conditions. The file owner matters.'],['Inventory checks','Record owner, origin, permissions, business need, and whether the file changed. Compare with the package inventory and request independent confirmation before labelling it malicious.']],
    hint: 'Focus on the unexpected owner, mode, and provenance combination.',
    lab: [evidenceQuestion([['File','Prepared inventory'],['Approved helper','Root-owned SUID; verified package source'],['Untracked helper','Root-owned SUID; no package or approval record']], 'Which finding warrants more review?', ['Both are proven malicious','The untracked helper','Neither needs a baseline'],1,'An unexplained root-owned SUID file increases uncertainty and potential impact. Verify ownership and provenance.')],
    quiz: [question('What does SUID potentially change?',['The effective user identity','A DNS record','An address mask'],0,'The bit can select the executable owner’s effective identity.'),question('What gives useful provenance?',['The application icon','A verified package and change record','The name length'],1,'Documented ownership and package inventory improve confidence.'),question('Does SUID alone establish abuse?',['Yes','Only on a file server','No, use provenance and process evidence'],2,'Approved programs can legitimately use it.')],
    takeaway: 'Investigate unexpected privileged files using evidence from inventory and audit logs.'
  },
  {
    route: 'linux-cron-audit', title: 'Check scheduled jobs for unsafe dependencies', refs: ['linux-creds','audit'],
    objective: 'Audit a cron job’s execution identity and the permissions on its inputs.',
    example: 'A reporting job follows a checklist every night. If an unprivileged group can rewrite a checklist used by root, the scheduler follows instructions from the wrong trust level.',
    terms: [['Cron scheduling','Cron launches configured tasks on a schedule under a specified account. The user running a job and the owner of the files it reads can differ.'],['Trusted dependencies','Review configuration, script ownership, and write access to files or directories the job relies on. Verify authorized output after correcting overly broad permissions.']],
    hint: 'Identify a privileged job whose inputs can change outside its approved role.',
    lab: [evidenceQuestion([['Job','Prepared permissions'],['Report','Runs as root; dependency writable by trainees'],['Refresh','Runs as reports; dependencies restricted']], 'Which risk should be corrected?', ['The limited Refresh job','Both are already proven compromised','Trainee write access to the root job’s dependency'],2,'Restrict the dependency to its intended owners and verify that the scheduled task still works.')],
    quiz: [question('What does cron do?',['Runs configured jobs on a schedule','Resolves service names','Decides Windows groups'],0,'Cron is a task scheduler.'),question('Why audit dependent directories?',['Only file names matter','Directory write access can affect the files a job trusts','It establishes user identity by itself'],1,'Check effective write control around the files as well.'),question('What confirms an actual root process?',['The job’s nickname','An empty output file','A correlated process record with effective UID 0'],2,'The process context supports the root-execution claim.')],
    takeaway: 'Check the complete trust chain for scheduled work.'
  }
];

topicLessons[7] = [
  {
    route: 'lateral-segment-map', title: 'Map segment boundaries and secondary hosts', refs: ['segmentation','captures'],
    objective: 'Build a three-hop path from prepared flow records and distinguish route from authorization.',
    example: 'Employees cannot directly reach backups, but a reporting server has an approved route for one task. A path through that server needs its own review.',
    terms: [['Segmentation','Different network segments can have different access rules. A blocked direct route does not establish that all intermediate paths are blocked.'],['Pivot and second host','A pivot uses an intermediate system’s reachability. Record both the original source and the host that actually starts the connection to the second network.']],
    hint: 'Find the host present as a destination in one flow and a source in the next.',
    lab: [evidenceQuestion([['Flow','Observation'],['F1','Employee → BACKUP denied'],['F2','Employee → REPORT allowed'],['F3','REPORT → BACKUP accepted']], 'Which system links the observed paths?', ['The employee gateway name only','REPORT','No system'],1,'REPORT appears as the destination of the first allowed leg and the source of the second.')],
    quiz: [question('What records a route segment?',['Source and destination','Wallpaper','File extension'],0,'A flow names network endpoints.'),question('Does an allowed route prove its use was authorized?',['Always','No. Check the account, service, and purpose.','Only if the host name is short'],1,'A connection can be reachable yet unacceptable for the observed user or task.'),question('What can validate secondary-host access?',['A guess about routing','An old screenshot only','A target logon matching the flow'],2,'Target evidence gives context beyond network reachability.')],
    takeaway: 'Draw each hop, then attach the log that supports it.'
  },
  {
    route: 'lateral-tunnel-telemetry', title: 'Interpret SSH tunnels and forwarded traffic', refs: ['captures','segmentation','audit'],
    objective: 'Compare an encrypted management session with records that support a forwarding hypothesis.',
    example: 'A support device maintains an encrypted connection to a host that can reach a restricted subnet. The analyst checks the documented purpose and the host’s subsequent connections.',
    terms: [['Tunnels and forwarding','An SSH tunnel can carry traffic inside an encrypted session. Port forwarding relays traffic between endpoints. These capabilities have legitimate administrative uses.'],['Unusual onward reachability','Prepared records showing an intermediate machine contacting multiple restricted addresses can help scope suspected discovery. Compare independent host and routing evidence before concluding a tunnel or unauthorized activity occurred.']],
    hint: 'An encrypted flow is a clue. Check the configuration and downstream activity.',
    lab: [evidenceQuestion([['Record','Observation'],['T1','Encrypted management connection to REPORT'],['T2','REPORT reaches several backup hosts shortly afterward'],['T3','Change ticket allows only one scheduled backup destination']], 'Which investigation is best?', ['The tunnel is proven by encryption','Compare the management session with endpoint activity and approved destinations','Ignore the extra flows because SSH is encrypted'],1,'Time and policy context justify investigation. User and process evidence can test the forwarding hypothesis.')],
    quiz: [question('What does port forwarding do conceptually?',['Relays traffic between endpoints','Changes group membership','Decides a DNS suffix'],0,'Forwarding moves traffic between a listening point and a destination.'),question('Does encryption prove forwarding?',['Yes','No','Only in a lab'],1,'A direct administrative session can also be encrypted.'),question('What helps identify unauthorized use?',['A port name alone','Packet volume alone','Endpoint activity and the approved purpose of the path'],2,'Use correlated records and policy to assess intent and scope.')],
    takeaway: 'Correlate the intermediate host’s activity with both legs of the observed connection.'
  },
  {
    route: 'lateral-account-containment', title: 'Investigate account reuse and contain movement', refs: ['logon','privileged','segmentation'],
    objective: 'Assess a service identity used on several hosts and propose a scoped containment action.',
    example: 'A shared account appears on an employee device and a backup host. One affected identity can expand the number of systems a response team needs to examine.',
    terms: [['Reuse evidence','Match account, host, source, and time across independent logon records. A common label does not necessarily identify the same local account.'],['Containment','Limit where privileged identities can sign in and restrict access to approved network paths. Verify legitimate backup and management tasks after a change.']],
    hint: 'Check which accounts, roles, and routes are intentionally shared.',
    lab: [evidenceQuestion([['Record','Observation'],['Expected','Backup identity signs in only from the managed backup host'],['Observed','Same verified domain identity signs in from an ordinary workstation']], 'Which response fits the evidence?', ['Separate and restrict the identity, then retest backups','Approve the workstation by default','Remove every service identity'],0,'Restrict the unexpected path and preserve approved operations.')],
    quiz: [question('What helps distinguish two similarly named accounts?',['Verified identity identifiers and scope','Their display font','Their hostname lengths'],0,'A verified identifier resolves the ambiguity.'),question('What limits credential reuse across hosts?',['One shared administrator login','Distinct managed credentials and scoped logons','A public backup share'],1,'Both controls reduce the reachable scope of one credential.'),question('What should containment verify?',['Only whether a ticket was created','That backups are disabled','The restricted path fails and authorized jobs still work'],2,'Test the security outcome and business continuity.')],
    takeaway: 'Confirm identity and route before applying least-disruptive containment.'
  }
];

topicLessons[8] = [
  {
    route: 'ad-directory-inventory', title: 'Domain controllers, LDAP, users, and groups', refs: ['ad','dns','sid'],
    objective: 'Read a directory inventory and trace indirect membership to a privileged group.',
    example: 'A directory is like the company’s access roster. A person can receive a role indirectly when a group they belong to is itself a member of another group.',
    terms: [['Domain controllers and LDAP','An Active Directory (AD) domain controller handles domain authentication and directory services. Lightweight Directory Access Protocol (LDAP) lets authorized clients query directory objects. An inventory reflects the query’s scope and permissions.'],['Nested groups','Effective access can follow group relationships. Trace each membership link and verify the final entitlement with the approved role owner.']],
    hint: 'Start with the user and follow membership links in order.',
    lab: [evidenceQuestion([['Object','Prepared directory membership'],['Alex','Designers'],['Designers','Report Editors'],['Report Editors','Can edit approved reports']], 'What can you infer from this snapshot?', ['Alex owns the domain','Alex may inherit report-edit access through nested membership','Alex must be able to edit every share'],1,'The chain supports a specific entitlement, which should be checked against the target’s effective permissions.')],
    quiz: [question('What does LDAP do here?',['Runs a desktop program','Queries directory data according to permissions','Changes routing masks'],1,'LDAP is a directory access protocol.'),question('Where can indirect rights come from?',['Nested group membership','A generic service banner','A DNS PTR record alone'],0,'Follow group nesting to see how rights are inherited.'),question('What distinguishes a domain controller from an ordinary member server?',['Every member server issues tickets','Their screen resolution','The controller provides directory and domain authentication services'],2,'File or application servers may join the domain without acting as controllers.')],
    takeaway: 'Trace nested memberships before accepting or removing an entitlement.'
  },
  {
    route: 'ad-kerberos-flow', title: 'Follow Kerberos tickets and service identities', refs: ['ad','ticket-log'],
    objective: 'Put the Kerberos ticket flow in order and identify the service account attached to a request.',
    example: 'A staff member first visits the ticket desk, then obtains a ticket for one specific service. The ticket is presented to that service when the employee requests access.',
    terms: [['Ticket flow','The Key Distribution Center (KDC) issues a ticket-granting ticket. The client uses it to request a service ticket, then presents that ticket to the application.'],['Service principals','A service principal name (SPN) identifies a service instance and is registered to a directory account. A ticket request shows interest in a service, while application authorization determines what can be done there.']],
    hint: 'The client needs the ticket-granting ticket before asking for a service ticket.',
    lab: [{ sequence: ['Present service ticket to the application','Request a service ticket','Obtain a ticket-granting ticket'], order: [2,1,0], prompt: 'Build the usual ticket sequence.', explanation: 'Obtain the ticket-granting ticket, request a service ticket, and then present that ticket to the service.' }],
    quiz: [question('Which component issues the tickets?',['The local switch','The packet capture tool','The KDC'],2,'The key distribution centre is the ticket authority.'),question('What associates a service with an account?',['A service principal name','A VLAN alone','A firewall icon'],0,'Directory registrations link the service identity and the account.'),question('What does a service ticket request prove?',['Every file was opened','The service ticket was requested','The password was recovered'],1,'A ticket request is a narrower observation than service use or compromise.')],
    takeaway: 'Separate ticket issuance, service authentication, and application authorization.'
  },
  {
    route: 'ad-ticket-defense', title: 'Investigate Kerberoasting risk and directory changes', refs: ['ticket-log','password-policy','privileged'],
    objective: 'Use ticket and identity evidence to triage potential offline password-guessing exposure.',
    example: 'A workstation requests many services it has never used before. The security team compares those requests with the service-account inventory and privileged group history.',
    terms: [['Kerberoasting and offline guessing','Kerberoasting refers to abuse of Kerberos service-ticket material for offline password guessing. A captured or requested ticket alone does not show a password was found. Strong, managed service credentials reduce exposure to weak guesses.'],['Directory changes and scope','Use the service principal name, source, and ticket baseline to review anomalies. A confirmed privilege change needs verified membership or authorization evidence. Reduce unnecessary service-account privileges, then test app operation.']],
    hint: 'Separate ticket requests, account weakness, and privilege changes.',
    lab: [evidenceQuestion([['Record','Prepared evidence'],['K1','Unexpected burst of 4769 requests for unrelated services'],['K2','Reporting account has excessive nested rights'],['K3','No reviewed change shows new privileged membership']], 'What should you report?', ['Domain escalation confirmed','Offline guessing definitely succeeded','Ticket anomaly and excessive privileges need review; escalation remains unverified'],2,'The evidence supports an investigation and a specific access review, without proving a recovered password or membership change.')],
    quiz: [question('Which event records a Kerberos service-ticket request?',['4769','A firewall allow rule','An ARP reply'],0,'Event 4769 reports service-ticket request activity.'),question('Which option helps reduce service-account exposure?',['Share a weak password','Managed credentials and least privilege','Remove all log retention'],1,'Strong credentials and scoped privileges mitigate different risks.'),question('What supports a claim that domain permissions changed?',['A sudden burst of tickets alone','An account name alone','A verified authorization or membership change'],2,'Authorization changes require evidence of the change itself.')],
    takeaway: 'Use service-ticket anomalies as investigation leads and verify privileged impact separately.'
  }
];

topicLessons[9] = [
  {
    route: 'defense-network-logging', title: 'Combine flow, firewall, endpoint, and identity logs', refs: ['audit','logon','captures'],
    objective: 'Choose the right record for an investigative question and correlate sources.',
    example: 'A flow record is like a dated envelope with addresses. A firewall decision describes the checkpoint’s action. An endpoint record can identify the process behind the connection.',
    terms: [['Network sources','Flow records show communication endpoints and times. Firewall records show policy decisions or matches. A server record can confirm a service accepted a connection.'],['Host and account context','Endpoint and identity records add process and user detail. Confirm clocks, time zones, and device identity before correlating.']],
    hint: 'Find the source that actually records a process or identity.',
    lab: [evidenceQuestion([['Log','Prepared fields'],['Flow','Source, destination, time'],['Firewall','Rule and allow decision'],['Endpoint','Process and initiating user']], 'Which record best answers “what program started the connection”?', ['Firewall','Endpoint','Flow'],1,'The endpoint record includes the initiating process.')],
    quiz: [question('Which source best shows the matched network rule?',['Firewall decision log','Keyboard history','App logo'],0,'Firewall decisions can identify which rule applied.'),question('Why align clocks?',['To change the direction of the connection','To compare records in the same time window','To replace identity logs'],1,'Time alignment helps associate related observations.'),question('What confirms that a server accepted the application request?',['A policy document alone','A portal title','The target service log'],2,'The target record can establish application-level acceptance.')],
    takeaway: 'Ask a specific evidence question before choosing a log.'
  },
  {
    route: 'defense-traffic-patterns', title: 'Compare burst and low-volume network activity', refs: ['audit','captures'],
    objective: 'Identify patterns at different time scales while respecting planned network activity.',
    example: 'An approved inventory run sends a quick burst of traffic. Another device reaches a few unfamiliar destinations each hour. Review both through the appropriate time window.',
    terms: [['Traffic volume and cadence','Burst activity stands out in a short period. Low-volume activity can be visible only when you group observations over a longer period and compare them with each device’s usual behavior.'],['Detection context','Destination diversity, service use, scheduled work, and actor identity matter. A high count or quiet cadence alone does not establish intent.']],
    hint: 'Use the baseline, reporting window, and change ticket together.',
    lab: [evidenceQuestion([['Source','Prepared observation'],['AUDIT-01','Large burst with valid change ticket'],['STAFF-07','Few new internal destinations each hour, no matching ticket']], 'Which additional check is most useful?', ['Ignore the sparse events','Treat all audits as confirmed attacks','Group STAFF-07 events over time and compare them with its usual destinations'],2,'Longer aggregation and contextual review can reveal unusual low-volume activity.')],
    quiz: [question('What can a longer observation window show?',['Repeated sparse patterns','Every user password','An exact process name in every flow'],0,'It gives dispersed events enough context to form a pattern.'),question('Does high volume establish malicious intent?',['Always','No, check purpose and authorization','Only on a guest network'],1,'A scheduled inventory can generate a burst.'),question('What should follow a pattern alert?',['Delete the evidence','Assume compromise','Correlate endpoint and policy context'],2,'Additional evidence supports a defensible diagnosis.')],
    takeaway: 'Tune detection for different time windows and verify with context.'
  },
  {
    route: 'defense-firewall-gaps', title: 'Review unexpected paths through a firewall boundary', refs: ['segmentation','audit'],
    objective: 'Compare actual firewall decisions with the intended policy and verify a repair.',
    example: 'Guests are denied file server access in the policy document, but a broad legacy exception allows an observed session. The investigation focuses on the exact source, service, and matching rule.',
    terms: [['Policy and enforcement','Traffic can follow an unexpected route or match a broader rule than intended. Compare routing, firewall decisions, and target evidence before describing a policy failure.'],['Narrow repair and paired tests','Review which legitimate traffic depends on the rule. Restrict it to approved paths and verify both an allowed and a denied case after the change.']],
    hint: 'A matched allow rule gives a concrete candidate to review.',
    lab: [evidenceQuestion([['Record','Prepared observation'],['Policy','Guests may not reach the file share'],['Firewall','Legacy rule allowed guest-to-files connection'],['Server','Request accepted']], 'What is the best first repair?', ['Review and narrow the matched rule, then retest guest and employee paths','Block all staff traffic','Delete the firewall logs'],0,'The supported problem is a particular rule and path. A paired retest checks the change and expected business access.')],
    quiz: [question('Which record identifies the actual allow decision?',['The written policy only','The matched firewall log','The guest computer’s icon'],1,'A decision log records what applied to the observed traffic.'),question('Why also review routes?',['A different path may cross a different boundary','Routes store passwords','Route names are user roles'],0,'Traffic may not cross the policy point you initially assumed.'),question('What is a paired verification?',['Run only a file listing','Check a single allowed source','Test both intended deny and intended allow cases'],2,'Both cases matter for policy enforcement and service continuity.')],
    takeaway: 'Tie an unexpected path to the evidence and verify the specific policy correction.'
  }
];

topicLessons[10] = [
  {
    route: 'ctf-initial-access', title: 'Phase 1 · Investigate initial access', refs: ['logon','audit'],
    objective: 'Start an incident timeline using the earliest corroborated sign-in.',
    example: 'A vendor support identity signs in from an unfamiliar endpoint. Start with what the records establish and identify what is still missing.',
    terms: [['First observed access','The first event available to you is the earliest observation, which might be later than the actual incident start. Record source, destination, account, time, and outcome.'],['Corroboration','Compare a successful logon with device inventory, authentication factors, and scheduled work. An unusual source invites investigation without proving how access was obtained.']],
    hint: 'Look for two independent records that agree.',
    lab: [evidenceQuestion([['Time','Prepared event'],['08:11','VPN success for vendor support'],['08:12','Target records a successful session from the same device'],['Change registry','No approved support session found']], 'What should your first timeline entry say?', ['The VPN software was exploited','An unexpected successful session was observed; entry method remains open','The vendor definitely approved the session'],1,'The records establish successful access and give enough context to flag it as unexpected.')],
    quiz: [question('Which source can corroborate an initial VPN session?',['Target authentication record','Network diagram alone','A task label'],0,'A matching destination record supports the observed session.'),question('What is an earliest observed event?',['Always the true beginning','The first supported event in the available evidence','A guarantee of motive'],1,'Earlier events may be missing from the dataset.'),question('What belongs in the timeline entry?',['A guessed exploit','Only the weekday','Timestamp, identity, affected device, and evidence reference'],2,'These details let another analyst verify the entry.')],
    takeaway: 'Record the earliest supported event and keep the method open until corroborated.'
  },
  {
    route: 'ctf-local-privilege', title: 'Phase 2 · Verify local privilege', refs: ['special-logon','privileged','linux-creds'],
    objective: 'Determine whether the supplied process record confirms elevation and where it applies.',
    example: 'A prepared endpoint record shows an elevated context on one host. Decide whether it also says anything about the rest of the domain.',
    terms: [['Local scope','An elevated local process can operate with additional rights on the host. Windows process tokens and Linux effective identities describe context on their respective systems.'],['Domain scope','Domain-wide rights require evidence tied to directory privileges or another domain authorization decision. A single local process does not establish that larger scope.']],
    hint: 'Ask which machine produced the process record.',
    lab: [evidenceQuestion([['Evidence','Observation'],['Process audit','Elevated token on WORK-12'],['Directory snapshot','No matching privileged group change']], 'What can your report confirm?', ['Local elevated activity on WORK-12','All domain administrators were replaced','No elevated activity'],0,'The process record establishes local scope. The directory snapshot does not corroborate a domain change.')],
    quiz: [question('What supports a Windows process’s effective authority?',['Its access token','The hostname alone','A subnet name'],0,'The access token describes the process security context.'),question('What supports broader domain impact?',['A short username','Verified directory or authorization evidence','The local time zone'],1,'Domain scope requires independently scoped evidence.'),question('What should a finding specify?',['Every host by default','An attack method without evidence','The host and privileges actually observed'],2,'Specific scope prevents an unsupported escalation claim.')],
    takeaway: 'Verify each privilege claim at the boundary where it applies.'
  },
  {
    route: 'ctf-credential-review', title: 'Phase 3 · Assess possible credential exposure', refs: ['privileged','password-policy','audit'],
    objective: 'Separate suspicious access to an identity store from evidence that credentials were recovered or reused.',
    example: 'An endpoint alert reports that an unfamiliar process accessed a protected identity store. The export contains event metadata rather than any secret values.',
    terms: [['Exposure and evidence','An alert about a sensitive store can identify where exposure may have occurred. It cannot establish which credentials were obtained without corroboration.'],['Scope and response','Identify affected users or services, check subsequent sign-ins, and ask the account owner to review or rotate the relevant secrets according to policy. Preserve logs and document evidence gaps.']],
    hint: 'An access attempt and verified credential recovery are different findings.',
    lab: [evidenceQuestion([['Evidence','Observation'],['Endpoint alert','Unexpected process accessed protected storage'],['Identity logs','No matching reuse in the reviewed time window']], 'What should the case note say?', ['All credentials were recovered','Potential exposure worth scoping; recovery and reuse unverified','No possible risk because no secret appears in logs'],1,'The alert supports possible exposure. Neither record proves which identity material was recovered or later reused.')],
    quiz: [question('What is the right scope to determine first?',['Which identities may be affected','Every password value','The network brand'],0,'Identify affected identities before deciding on remediation.'),question('What would support possible reuse?',['A blank metadata field','Correlated subsequent logons and endpoint evidence','A guessed IP from memory'],1,'Match the account, source, target, and timing.'),question('Why preserve the alert?',['To email secret values','To delete account history','To let another analyst verify the evidence and time window'],2,'Preserve provenance and context.')],
    takeaway: 'Respond to potential exposure while staying precise about verified recovery and reuse.'
  },
  {
    route: 'ctf-movement-trace', title: 'Phase 4 · Follow the lateral path', refs: ['segmentation','logon','audit'],
    objective: 'Reconstruct movement between two hosts and choose a containment check.',
    example: 'The workstation involved in the first alert is followed by a saved flow to the backup network and a matching secondary logon.',
    terms: [['Host-to-host correlation','Match source, destination, account context, and time. A firewall acceptance establishes a network observation. A target session log adds evidence that authentication succeeded.'],['Containment test','Restrict the suspect path and verify service accounts still reach only their approved destinations. Capture evidence before and after the change.']],
    hint: 'Find the matching flow and target logon.',
    lab: [evidenceQuestion([['Evidence','Observation'],['Flow','WORK-12 → BACKUP-02 accepted'],['Backup log','Matching logon from WORK-12 by the service identity'],['Policy','Only management hosts may use that identity']], 'Which route is supported?', ['A guest device used every backup host','There was no activity beyond WORK-12','WORK-12 reached BACKUP-02 and authenticated as the recorded identity'],2,'The flow and corresponding target logon support that specific path.')],
    quiz: [question('What adds identity detail to an accepted flow?',['A matching target logon','A topology label alone','The device icon'],0,'The logon tells you which identity was accepted.'),question('What should the containment check preserve?',['A legacy broad rule','Approved management access','Every possible path'],1,'Contain confirmed movement while maintaining authorized business operations.'),question('Can one verified path establish compromise across the subnet?',['Yes','Always in the same time window','No, scope other systems independently'],2,'Each additional host needs its own evidence.')],
    takeaway: 'Draw the confirmed path and explicitly label the systems still under review.'
  },
  {
    route: 'ctf-domain-review', title: 'Phase 5 · Assess directory discovery and escalation', refs: ['ad','ticket-log','privileged'],
    objective: 'Report the strongest domain-level conclusion supported by directory and ticket evidence.',
    example: 'Near the end of the timeline, the domain controller records group queries and requests for service tickets. Review what those events establish before escalating the incident classification.',
    terms: [['Discovery indicators','Unusual group reads and ticket requests can show directory or service discovery. Compare the source and time with legitimate administration and application workflows.'],['Escalation indicators','A confirmed change to effective rights needs evidence such as verified privileged membership, changed authorization, or a scoped administrator action. Search gaps should be visible in the handover.']],
    hint: 'Directory reads are different from membership changes.',
    lab: [evidenceQuestion([['Evidence','Observation'],['Directory audit','Unexpected group queries'],['Kerberos audit','Several service tickets requested'],['Membership comparison','No privileged change in reviewed records']], 'What is the strongest defensible conclusion?', ['Discovery activity is observed; domain escalation is unverified','Every domain secret was recovered','The entire directory is confirmed compromised'],0,'The supplied records support discovery observations without corroborating a privilege change.')],
    quiz: [question('What establishes directory discovery in this case?',['The group query record','A desktop UI theme','An unrelated FTP transfer'],0,'The record shows directory groups were queried.'),question('What would support a claim of increased domain rights?',['More unknown ticket events alone','A verified privileged membership or authorization change','An updated device name'],1,'Actual rights changes require specific authorization evidence.'),question('What should the handover include?',['Only a dramatic conclusion','Only the packet count','Observations, evidence references, unknowns, and next checks'],2,'The next analyst needs both findings and unresolved questions.')],
    takeaway: 'Use precise domain-level claims and document the evidence required to verify stronger ones.'
  }
];
