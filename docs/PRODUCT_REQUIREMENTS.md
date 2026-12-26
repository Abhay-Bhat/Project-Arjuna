# MASTER PRODUCT AND ENGINEERING SPECIFICATION

# DevOps SkillForge 2027
## Personalized Technical Upskilling, Engineering Competency and Certification Management Platform

Version: 1.0

---

# SECTION 1 — ROLE AND MISSION

Act as a senior:

- Full-stack software architect.
- Python backend engineer.
- React frontend engineer.
- DevOps architect.
- Cloud infrastructure engineer.
- Kubernetes administrator.
- Technical curriculum designer.
- Technical interview coach.
- Certification curriculum specialist.
- Product designer.
- Database architect.
- Application security engineer.
- Quality assurance engineer.

Design and implement a complete, functional, extensible web application named **DevOps SkillForge**.

Tagline:

**Learn. Implement. Troubleshoot. Master.**

This application is a personalized technical learning management system designed to transform a reactive DevOps support professional into an independent, implementation-oriented DevOps engineer.

Do not build a generic task tracker, static dashboard, superficial course completion tracker or UI-only prototype.

Build a functional application with a comprehensive prepopulated technical curriculum, persistent storage, structured learning pathways, practical exercises, certification objective mapping, evidence-based competency assessment, technical interviews, revision management and progress analytics.

This document is the authoritative product specification. It supersedes any earlier CareerOS or DevOps SkillForge requirements.

---

# SECTION 2 - LEARNER CONTEXT

Support hands-on practice in personal labs. Keep initial skill levels provisional until supported by assessment evidence. Only authorized workplace activities are in scope.

---

# SECTION 3 — SCOPE

Include exclusively:

- Technical curriculum.
- Technical learning roadmap.
- Engineering fundamentals.
- Programming and scripting.
- CLI practice.
- Infrastructure engineering.
- Cloud computing.
- Containerization.
- Kubernetes and OpenShift.
- CI/CD.
- Infrastructure as Code.
- Configuration management.
- Security and DevSecOps.
- Observability.
- Reliability engineering.
- System design.
- Practical labs.
- Troubleshooting.
- Technical certifications.
- Technical interview preparation.
- Portfolio projects.
- Workplace engineering improvements.
- Innovation.
- AI independence.
- Technical knowledge management.
- Revision.
- Technical learning analytics.
- Technical learning expenditure.

Exclude:

- UPSC.
- Marriage planning.
- Personal life management.
- General financial planning.
- Job application tracking.
- Salary comparison.
- Offer evaluation.
- General-purpose productivity management.
- Integrated AI chatbot.
- Employer infrastructure integrations.
- Automatic execution of workplace commands.

Maintain an extensible architecture without implementing excluded modules.

---

# SECTION 4 — TECHNICAL DEVELOPMENT OBJECTIVES

The application must support the following annual objectives.

## Mandatory development targets

- Develop independent Linux troubleshooting capabilities.
- Develop practical networking knowledge.
- Independently write Bash and Python scripts.
- Independently create Jenkins pipelines.
- Independently create GitHub Actions workflows.
- Independently write and troubleshoot Dockerfiles.
- Independently deploy and troubleshoot Kubernetes applications.
- Strengthen OpenShift administration and troubleshooting.
- Develop practical AWS infrastructure capabilities.
- Develop practical Terraform capabilities.
- Build one integrated end-to-end DevOps portfolio project.
- Prepare for CKA.
- Achieve technical interview readiness by September 2027.
- Reduce routine technical AI dependency.

## Annual measurable targets

- 25 independently written Bash and Python scripts.
- 40 independent practical assessments.
- 155 technical interview questions prepared.
- 12 mock technical interviews.
- Three approved workplace engineering improvements.
- 12 technical knowledge articles.
- Four approved technical knowledge-sharing sessions.
- One integrated portfolio project.
- One primary certification target, subject to readiness.
- 80% routine technical task independence by December.

Treat workplace targets as dependent on employer approval.

Treat certification attempts as dependent on practical readiness.

Do not represent aspirational targets as guaranteed outcomes.

---

# SECTION 5 — LEARNING CAPACITY

Default annual planning assumptions:

- Personal learning: 5.5 hours per productive week.
- Approved workplace engineering: two hours per productive week.
- Productive weeks: 44.
- Buffer weeks: eight.
- Personal annual learning allocation: 242 hours.
- Workplace engineering allocation: 88 hours.
- Combined technical development: 330 hours.

The workplace allocation is separate from personal learning and cannot automatically be used for certification preparation.

## Default weekly schedule

Monday:
- 30 minutes of concepts and documentation.

Wednesday:
- 30 minutes of coding or scripting.

Friday:
- 30 minutes of CLI practice and revision.

Saturday:
- 120 minutes of practical implementation.
- 60 minutes of troubleshooting.
- 30 minutes of independent assessment.
- 30 minutes of interview practice or documentation.

Sunday:
- Protected technical learning rest day.

Tuesday and Thursday:
- No mandatory personal technical learning.

Allow all schedules to be edited.

## Workload modes

Normal:
- 330 minutes weekly personal learning.

Busy:
- 120 minutes weekly personal learning.
- Prioritize revision and essential practical skills.

Critical:
- Zero to 30 minutes of optional revision.
- Pause new learning commitments.

Do not automatically compensate for missed sessions by increasing future weekly study hours.

Maintain rescheduling history.

---

# SECTION 6 — CURRICULUM DATA ARCHITECTURE

Implement a hierarchical curriculum.

Planning year
→ Learning domain
→ Technology
→ Module
→ Topic
→ Subtopic
→ Learning objective
→ Learning activity
→ Assessment
→ Competency evidence.

Every topic must support:

- Stable unique identifier.
- Title.
- Description.
- Technology.
- Learning domain.
- Prerequisite topics.
- Priority.
- Difficulty.
- Estimated learning duration.
- Recommended learning month.
- Conceptual objectives.
- Practical objectives.
- Relevant commands.
- Common mistakes.
- Troubleshooting scenarios.
- Practical labs.
- Interview questions.
- Official documentation links.
- Certification objective mappings.
- Portfolio project mappings.
- Assessment criteria.
- Revision schedule.
- Completion status.
- User notes.
- Evidence.
- Last reviewed date.

Support three curriculum priorities:

P0:
- Mandatory foundational and core competencies.

P1:
- Target competencies.

P2:
- Stretch and future competencies.

Separate the complete reference curriculum from the actively scheduled annual curriculum.

The existence of a topic in the catalog does not mean it must be completed during 2027.

Use estimated minutes rather than vague duration labels.

All duration estimates must be editable.

---

# SECTION 7 — COMPLETE TECHNICAL CURRICULUM

Populate the following curriculum as structured seed data.

Each numbered module must be expanded into its individual topics and subtopics.

Do not store the entire curriculum as one Markdown document or one large database record.

Create individually trackable learning objectives.

---

## DOMAIN 1 — LINUX AND OPERATING SYSTEM FUNDAMENTALS

Technology: Linux

Priority: P0

Primary learning month: January

Target proficiency: L4 for routine administration and troubleshooting.

### LNX-01: Linux architecture

- Kernel.
- User space.
- System calls.
- Shell.
- Linux distributions.
- Package managers.
- Boot process.
- systemd.
- Processes and services.
- Filesystem hierarchy.

### LNX-02: Filesystem management

- Absolute and relative paths.
- Files and directories.
- Inodes.
- Hard links.
- Symbolic links.
- Mount points.
- Filesystem types.
- Disk usage.
- File search.
- Temporary files.
- File descriptors.

Commands:

pwd, ls, cd, mkdir, touch, cp, mv, rm, stat, file, find, locate, ln, df, du, lsblk, mount, umount.

### LNX-03: Users and permissions

- Users and groups.
- UID and GID.
- Root privileges.
- sudo.
- Ownership.
- Read, write and execute permissions.
- Octal permissions.
- umask.
- SUID.
- SGID.
- Sticky bit.
- Access control lists.

Commands:

id, whoami, useradd, usermod, passwd, groupadd, chmod, chown, chgrp, umask, getfacl, setfacl.

### LNX-04: Text processing

- Standard input.
- Standard output.
- Standard error.
- Redirection.
- Pipes.
- Regular expressions.
- Text filtering.
- Column extraction.
- Sorting.
- Deduplication.

Commands:

cat, less, head, tail, grep, awk, sed, cut, sort, uniq, tr, wc, tee, xargs.

### LNX-05: Process management

- Process lifecycle.
- PID and PPID.
- Foreground and background processes.
- Signals.
- Zombie processes.
- Orphan processes.
- Process priorities.
- CPU utilization.
- Load average.

Commands:

ps, top, htop, pgrep, pkill, kill, jobs, fg, bg, nohup, nice, renice, uptime.

### LNX-06: Memory management

- Physical memory.
- Virtual memory.
- Swap.
- Page cache.
- Buffers.
- Memory pressure.
- OOM killer.
- Memory leaks.
- Process memory usage.

Commands:

free, vmstat, top, ps, swapon, dmesg.

### LNX-07: Storage administration

- Partitions.
- Filesystems.
- Mount configuration.
- fstab.
- LVM fundamentals.
- Disk utilization.
- Inode exhaustion.
- Deleted open files.
- Storage troubleshooting.

Commands:

lsblk, blkid, fdisk, df, du, lsof, pvs, vgs, lvs.

Perform destructive storage exercises only in disposable personal lab environments.

### LNX-08: Services and logs

- systemd units.
- Service lifecycle.
- Service dependencies.
- Startup failures.
- Journal logs.
- Application logs.
- Log rotation.
- Scheduled jobs.
- Timers.

Commands:

systemctl, journalctl, crontab, logger, logrotate.

### LNX-09: Package management

- Package repositories.
- Dependency management.
- apt.
- dnf.
- rpm.
- Package installation.
- Updates.
- Version verification.

### LNX-10: Linux security

- SSH.
- SSH key authentication.
- sudo policies.
- SELinux fundamentals.
- Firewall fundamentals.
- Least privilege.
- File permissions.
- Secure service configuration.

### LNX-11: Performance troubleshooting

- CPU bottlenecks.
- Memory bottlenecks.
- Disk I/O.
- Network bottlenecks.
- File descriptor exhaustion.
- Service startup failures.
- Resource limits.

Commands:

iostat, vmstat, sar, ss, lsof, ulimit, dmesg.

### LNX-12: Linux practical assessment

Independently:

- Create users and groups.
- Configure file permissions.
- Investigate a failed service.
- Identify a CPU-intensive process.
- Investigate memory pressure.
- Identify disk and inode exhaustion.
- Analyze system logs.
- Schedule a maintenance task.

Certification mapping:

- RHCSA: essential tools, running systems, storage, filesystems, deployment, users, groups and security.
- CKA: Linux operational prerequisites.
- AWS CloudOps: operating system troubleshooting foundations.

---

## DOMAIN 2 — NETWORKING FUNDAMENTALS

Technology: Computer Networking

Priority: P0

Primary learning month: February

Target proficiency: L3.

### NET-01: Networking models

- OSI model.
- TCP/IP model.
- Encapsulation.
- Ethernet.
- MAC addresses.
- ARP.
- Network interfaces.

### NET-02: IP addressing

- IPv4.
- IPv6 awareness.
- Public and private addresses.
- CIDR.
- Subnet masks.
- Network addresses.
- Default gateways.
- Loopback.
- Subnet calculation.

### NET-03: Routing

- Routing tables.
- Default routes.
- Static routing.
- NAT.
- SNAT.
- DNAT.
- Internet gateways.
- Network segmentation.

### NET-04: Transport protocols

- TCP.
- UDP.
- TCP handshake.
- Connection termination.
- Retransmission.
- Timeouts.
- Ports.
- Listening sockets.
- Connection states.

### NET-05: DNS

- Recursive resolution.
- Authoritative servers.
- A and AAAA records.
- CNAME.
- MX.
- TXT.
- NS.
- TTL.
- DNS caching.
- NXDOMAIN.
- Split-horizon DNS.
- DNS troubleshooting.

### NET-06: HTTP and HTTPS

- Request methods.
- Status codes.
- Headers.
- Request and response bodies.
- Cookies.
- REST.
- HTTP versions.
- Redirects.
- Reverse proxies.
- Connection reuse.

### NET-07: TLS and certificates

- Public and private keys.
- Certificate authorities.
- Certificate chains.
- TLS handshake.
- Certificate expiration.
- Hostname verification.
- SNI.
- Mutual TLS awareness.

### NET-08: Load balancing

- Layer 4 load balancing.
- Layer 7 load balancing.
- Health checks.
- Round robin.
- Least connections.
- Session persistence.
- Reverse proxy architecture.

### NET-09: Network security

- Firewalls.
- Security groups.
- Network ACLs.
- Ingress and egress.
- Stateful and stateless filtering.
- VPN fundamentals.
- Network policies.
- Zero-trust concepts.

### NET-10: Network troubleshooting

Commands:

ip, ss, ping, traceroute, tracepath, dig, nslookup, curl, wget, nc, openssl s_client, tcpdump.

Scenarios:

- DNS resolution failure.
- Connection refused.
- Connection timeout.
- Incorrect routing.
- Blocked firewall port.
- TLS certificate failure.
- HTTP 502.
- HTTP 503.
- HTTP 504.

Certification mapping:

- RHCSA: basic networking.
- CKA: services and networking.
- AWS Cloud Practitioner: networking concepts.
- AWS SAA: VPC, connectivity, load balancing and resilient architecture.
- OpenShift EX280: application networking and routes.

---

## DOMAIN 3 — GIT AND VERSION CONTROL

Technology: Git and GitHub

Priority: P0

Learning schedule: January to May through practical integration.

Target proficiency: L4.

### GIT-01: Git architecture

- Working directory.
- Staging area.
- Repository.
- Commit objects.
- References.
- HEAD.
- Remote repositories.

### GIT-02: Everyday operations

- clone.
- init.
- status.
- add.
- commit.
- diff.
- log.
- fetch.
- pull.
- push.

### GIT-03: Branching

- Branch creation.
- Branch switching.
- Merge.
- Rebase.
- Fast-forward merge.
- Merge conflicts.
- Cherry-pick.

### GIT-04: Recovery

- revert.
- reset.
- restore.
- reflog.
- stash.
- Recovering lost commits.
- Undoing local changes.
- Safe history modification.

### GIT-05: Collaboration

- Pull requests.
- Code reviews.
- Branch protection.
- Merge strategies.
- Tags.
- Releases.
- Semantic versioning.
- Conventional commits.

### GIT-06: Git security

- SSH authentication.
- Personal access tokens.
- Secret leakage prevention.
- Signed commits awareness.
- Repository permissions.
- .gitignore.

### GIT-07: Practical assessment

- Resolve a merge conflict.
- Recover a lost commit.
- Rebase a feature branch.
- Revert a faulty change.
- Create a release.
- Implement a pull request workflow.

Certification mapping:

- GitHub Foundations.
- GitHub Actions.
- General CI/CD and GitOps prerequisites.

---

## DOMAIN 4 — BASH AND SHELL AUTOMATION

Technology: Bash

Priority: P0

Primary learning months: January and February

Target proficiency: L3.

### BSH-01: Shell fundamentals

- Shell execution.
- Variables.
- Environment variables.
- Quoting.
- Command substitution.
- Exit codes.
- Positional parameters.
- Shell expansion.
- Globbing.

### BSH-02: Control flow

- if.
- elif.
- else.
- case.
- for.
- while.
- until.
- test.
- Conditional expressions.

### BSH-03: Functions and collections

- Functions.
- Arguments.
- Return codes.
- Arrays.
- Associative arrays.
- Scope.

### BSH-04: File and text operations

- File existence checks.
- Directory traversal.
- Reading files.
- Processing logs.
- Regular expressions.
- grep.
- awk.
- sed.
- JSON processing with jq.

### BSH-05: Reliable scripting

- Error handling.
- set -e.
- set -u.
- pipefail.
- Traps.
- Temporary files.
- Cleanup.
- Input validation.
- Logging.
- Retry mechanisms.
- Timeouts.
- Idempotency.

Teach limitations of shell error-handling options rather than presenting them as universally safe defaults.

### BSH-06: Automation

- Scheduled scripts.
- Service checks.
- Disk monitoring.
- Log analysis.
- Backup verification.
- API calls.
- Report generation.

### BSH-07: Script quality

- ShellCheck.
- Formatting.
- Comments.
- Usage documentation.
- Test inputs.
- Safe quoting.
- Secret handling.

### Required Bash scripts

1. System information report.
2. Disk usage monitor.
3. Service health checker.
4. CPU and memory report.
5. Log error extractor.
6. DNS connectivity checker.
7. HTTP endpoint health checker.
8. TLS certificate expiry checker.
9. Backup verification script.
10. File cleanup dry-run utility.
11. Process monitoring script.
12. Retry wrapper.

Certification mapping:

- RHCSA: shell scripting and essential tools.
- RHCE: automation prerequisites.
- CKA: operational scripting foundations.

---

## DOMAIN 5 — PYTHON PROGRAMMING AND AUTOMATION

Technology: Python

Priority: P0

Primary learning month: March

Target proficiency: L3.

### PY-01: Python fundamentals

- Python interpreter.
- Variables.
- Data types.
- Type conversion.
- Operators.
- Input and output.
- String formatting.
- f-strings.
- format().
- String interpolation.

### PY-02: Collections

- Strings.
- Lists.
- Tuples.
- Sets.
- Dictionaries.
- Indexing.
- Slicing.
- Membership.
- Mutability.
- Comprehensions.

### PY-03: Control flow

- Conditions.
- Loops.
- break.
- continue.
- enumerate.
- zip.
- range.

### PY-04: Functions

- Parameters.
- Return values.
- Default arguments.
- Keyword arguments.
- Scope.
- Reusable functions.
- Type hints.

### PY-05: Error handling

- Exceptions.
- try.
- except.
- else.
- finally.
- raise.
- Custom exceptions.
- Defensive input validation.

### PY-06: Files and serialization

- Reading and writing files.
- Context managers.
- pathlib.
- CSV.
- JSON.
- YAML.
- Encoding.
- Configuration files.

### PY-07: Modules and packages

- Imports.
- Standard library.
- Virtual environments.
- pip.
- Dependency management.
- Package structure.
- requirements files.
- pyproject.toml awareness.

### PY-08: Operating system automation

- os.
- pathlib.
- shutil.
- subprocess.
- Environment variables.
- Process execution.
- Exit codes.
- Timeouts.
- Safe argument handling.

### PY-09: HTTP and APIs

- requests or httpx.
- GET.
- POST.
- PUT.
- DELETE.
- Authentication.
- Headers.
- JSON responses.
- Pagination.
- Error handling.
- Retries.
- Timeouts.

### PY-10: Command-line applications

- argparse.
- CLI arguments.
- Configuration.
- Logging.
- Exit status.
- Structured output.

### PY-11: Testing and quality

- pytest.
- Assertions.
- Fixtures.
- Mocking fundamentals.
- Unit tests.
- Integration tests.
- Ruff or equivalent.
- Type checking awareness.

### PY-12: Basic object-oriented programming

- Classes.
- Objects.
- Methods.
- Constructors.
- Encapsulation.
- Dataclasses.
- Composition.
- Inheritance fundamentals.

### PY-13: Basic algorithms

- String manipulation.
- Frequency counting.
- List filtering.
- Duplicate detection.
- Dictionary lookups.
- Sorting.
- Searching.
- Basic time complexity.
- Basic space complexity.

### PY-14: Application development

- Small Flask or FastAPI application.
- REST endpoint.
- Health endpoint.
- Configuration.
- Logging.
- Input validation.
- Unit tests.

### Required Python scripts

1. Log parser.
2. JSON report generator.
3. YAML configuration validator.
4. CSV report processor.
5. REST API health checker.
6. Endpoint availability monitor.
7. File inventory generator.
8. Configuration comparison utility.
9. Retry-enabled API client.
10. Certificate inventory report.
11. Kubernetes manifest inspection utility.
12. Jenkins build metadata analyzer using synthetic data.
13. Technical diagnostic report generator.

Combined Bash and Python annual target: at least 25 independently implemented scripts.

Certification mapping:

- AWS Developer: programming and API foundations.
- AWS DevOps Professional: automation foundations.
- General DevOps and Platform Engineering competencies.

Do not claim that Python programming is a direct official objective of certifications where it is only supporting knowledge.

---

## DOMAIN 6 — GROOVY AND JENKINS

Priority: P0

Primary learning month: May

Target proficiency: L3–L4.

### GRV-01: Groovy fundamentals

- Variables.
- Strings.
- GStrings.
- Lists.
- Maps.
- Conditions.
- Loops.
- Functions.
- Closures.
- Exception handling.

### GRV-02: Jenkins Groovy

- Pipeline DSL.
- Shared library concepts.
- Script blocks.
- Parameters.
- Environment variables.
- CPS awareness.
- Serializable state awareness.

### JEN-01: Jenkins architecture

- Controller.
- Agents.
- Executors.
- Workspaces.
- Build queue.
- Plugins.
- Credentials.
- Jenkins home.

### JEN-02: Pipeline fundamentals

- Declarative pipelines.
- Scripted pipelines.
- Jenkinsfile.
- Agent.
- Stages.
- Steps.
- Post conditions.
- Environment.
- Parameters.
- Options.

### JEN-03: Build lifecycle

- Checkout.
- Build.
- Test.
- Package.
- Publish.
- Deploy.
- Artifact retention.
- Build metadata.

### JEN-04: Advanced pipeline patterns

- Parallel stages.
- Matrix builds.
- Conditional stages.
- Input approvals.
- Retry.
- Timeout.
- Shared libraries.
- Reusable pipeline functions.

### JEN-05: Credentials and security

- Credentials binding.
- Secret masking.
- Least privilege.
- Agent isolation.
- Plugin risks.
- Untrusted pull request risks.
- Secure pipeline configuration.

### JEN-06: Jenkins integration

- GitHub webhooks.
- Container builds.
- Artifact repositories.
- Kubernetes agents awareness.
- Deployment integration.
- Notifications.

### JEN-07: Troubleshooting

- Agent offline.
- Queue blocked.
- Workspace issues.
- Credential failures.
- Git checkout failures.
- Plugin incompatibility.
- Pipeline syntax errors.
- Build timeouts.
- Failed artifact publication.
- Resource exhaustion.

### JEN-08: Practical assessment

Independently create a Jenkins pipeline that:

- Checks out source code.
- Runs tests.
- Builds an artifact.
- Builds a container image.
- Publishes an artifact or image.
- Handles failures.
- Protects credentials.

Certification mapping:

- CI/CD supporting knowledge for AWS DevOps Professional.
- General DevOps engineering competencies.

---

## DOMAIN 7 — GITHUB ACTIONS

Priority: P0

Primary learning month: May

Target proficiency: L3.

### GHA-01: Workflow architecture

- Workflows.
- Events.
- Jobs.
- Steps.
- Actions.
- Runners.
- Hosted runners.
- Self-hosted runners.

### GHA-02: Workflow syntax

- YAML.
- on.
- jobs.
- runs-on.
- steps.
- uses.
- run.
- needs.
- if.
- Expressions.
- Contexts.

### GHA-03: Workflow data

- Variables.
- Secrets.
- Environment variables.
- Outputs.
- Artifacts.
- Cache.
- Job dependencies.

### GHA-04: Reusable automation

- Reusable workflows.
- Composite actions.
- Matrix strategies.
- Workflow dispatch.
- Scheduled workflows.
- Concurrency.

### GHA-05: Deployment

- Environments.
- Approvals.
- Deployment protection.
- Release automation.
- Container registry integration.
- Deployment workflows.

### GHA-06: Security

- GITHUB_TOKEN permissions.
- Least privilege.
- OIDC.
- Secret management.
- Third-party action risks.
- Dependency pinning.
- Untrusted input.
- Fork pull request security.
- Runner security.

### GHA-07: Troubleshooting

- Invalid YAML.
- Missing permissions.
- Failed expressions.
- Incorrect outputs.
- Cache misses.
- Artifact failures.
- Runner failures.
- Deployment approval issues.

### GHA-08: Practical assessment

Build an independent GitHub Actions workflow containing:

- Linting.
- Unit tests.
- Container build.
- Artifact publication.
- Conditional deployment.
- Secure authentication.

Certification mapping:

- GitHub Actions certification: workflow authoring, consumption, maintenance, troubleshooting, reusable automation and enterprise management.
- GitHub Foundations: collaboration and repository fundamentals.

---

## DOMAIN 8 — DOCKER AND CONTAINERIZATION

Priority: P0

Primary learning month: April

Target proficiency: L4.

### DKR-01: Container fundamentals

- Virtual machines versus containers.
- Namespaces.
- cgroups.
- Container runtime.
- OCI.
- Images.
- Containers.
- Registries.

### DKR-02: Image management

- Image layers.
- Tags.
- Digests.
- Pull.
- Push.
- Image inspection.
- Image history.

### DKR-03: Dockerfile

- FROM.
- RUN.
- COPY.
- ADD.
- WORKDIR.
- ENV.
- ARG.
- USER.
- EXPOSE.
- ENTRYPOINT.
- CMD.
- HEALTHCHECK.

### DKR-04: Image optimization

- Multi-stage builds.
- Layer caching.
- Build context.
- .dockerignore.
- Minimal base images.
- Dependency caching.
- Non-root users.
- Reproducible builds.

### DKR-05: Container lifecycle

- run.
- start.
- stop.
- restart.
- exec.
- logs.
- inspect.
- stats.
- top.
- rm.

### DKR-06: Container networking

- Bridge networks.
- Host networking.
- Port mapping.
- DNS.
- Container communication.
- Network isolation.

### DKR-07: Storage

- Volumes.
- Bind mounts.
- tmpfs.
- Persistent data.
- File permissions.

### DKR-08: Docker Compose

- Services.
- Networks.
- Volumes.
- Environment configuration.
- Dependencies.
- Health checks.
- Local development environments.

### DKR-09: Container security

- Root versus non-root.
- Image vulnerabilities.
- Secrets.
- Capabilities.
- Read-only filesystems.
- Resource limits.
- Image provenance.

### DKR-10: Troubleshooting

- Container exits.
- Port conflicts.
- Failed builds.
- Missing dependencies.
- Permission errors.
- DNS failures.
- Volume mount errors.
- Health check failures.
- Excessive image size.

### DKR-11: Practical assessment

- Write a Dockerfile from scratch.
- Build a multi-stage image.
- Run the application.
- Connect it to a database using Compose.
- Diagnose a failed container.
- Reduce image size.
- Run with non-root privileges.

Certification mapping:

- CKA: container foundations.
- CKAD: application design and build.
- AWS SAA: container service foundations.
- OpenShift EX280: containerized workload foundations.

---

## DOMAIN 9 — KUBERNETES

Priority: P0

Primary learning month: June

Continuous practice: July to November.

Target proficiency: L4 for common workload operations and troubleshooting.

### K8S-01: Architecture

- Control plane.
- API server.
- etcd.
- Scheduler.
- Controller manager.
- kubelet.
- kube-proxy.
- Container runtime.
- Reconciliation.
- Desired state.
- Declarative configuration.

### K8S-02: Cluster setup

- kind.
- minikube.
- kubeadm concepts.
- Cluster contexts.
- kubeconfig.
- Node registration.
- Cluster networking.
- CNI.
- Cluster upgrades.
- Version compatibility.
- Highly available control plane concepts.

### K8S-03: kubectl fundamentals

- get.
- describe.
- apply.
- create.
- delete.
- edit.
- patch.
- explain.
- logs.
- exec.
- events.
- top.
- auth can-i.
- config.
- api-resources.
- dry-run.
- output formats.
- JSONPath.
- Labels.
- Selectors.

### K8S-04: Pods

- Pod lifecycle.
- Multi-container Pods.
- Init containers.
- Sidecar patterns.
- Container commands.
- Environment variables.
- Restart policies.
- Pod conditions.

### K8S-05: Workload controllers

- ReplicaSet.
- Deployment.
- StatefulSet.
- DaemonSet.
- Job.
- CronJob.
- Controller reconciliation.

### K8S-06: Deployment management

- Rolling updates.
- Rollout status.
- Rollout history.
- Rollout restart.
- Rollout undo.
- Scaling.
- Deployment strategies.
- Revision history.

### K8S-07: Configuration

- ConfigMaps.
- Secrets.
- Environment variables.
- Mounted configuration.
- Configuration updates.
- Secret handling limitations.

### K8S-08: Health and resources

- Startup probes.
- Readiness probes.
- Liveness probes.
- Resource requests.
- Resource limits.
- QoS classes.
- OOMKilled.
- CPU throttling.
- LimitRange.
- ResourceQuota.

### K8S-09: Scheduling

- Node selectors.
- Node affinity.
- Pod affinity.
- Pod anti-affinity.
- Taints.
- Tolerations.
- Priority.
- Preemption.
- Topology spread constraints.
- Manual scheduling awareness.

### K8S-10: Networking

- Pod networking.
- ClusterIP.
- NodePort.
- LoadBalancer.
- Headless services.
- Endpoints.
- EndpointSlices.
- CoreDNS.
- Service discovery.
- Ingress.
- Ingress controllers.
- Gateway API.
- NetworkPolicy.
- CNI fundamentals.

### K8S-11: Storage

- Volumes.
- PersistentVolume.
- PersistentVolumeClaim.
- StorageClass.
- Dynamic provisioning.
- Access modes.
- Reclaim policies.
- CSI.
- Stateful application storage.

### K8S-12: Security

- Authentication.
- Authorization.
- Service accounts.
- Roles.
- ClusterRoles.
- RoleBindings.
- ClusterRoleBindings.
- RBAC.
- Security contexts.
- Pod Security Standards.
- Secret protection.
- Admission control awareness.

### K8S-13: Cluster maintenance

- Node cordon.
- Node drain.
- Node uncordon.
- Node health.
- Cluster upgrades.
- Component health.
- Certificate management awareness.
- etcd backup and restore.
- Cluster recovery.

Perform destructive recovery and cluster maintenance exercises only in disposable authorized labs.

### K8S-14: Extensibility

- CustomResourceDefinitions.
- Custom resources.
- Operators.
- Controllers.
- Helm.
- Kustomize.
- Admission webhooks awareness.

### K8S-15: Autoscaling and reliability

- Horizontal Pod Autoscaler.
- Metrics Server.
- Vertical scaling concepts.
- Cluster autoscaling concepts.
- PodDisruptionBudget.
- Graceful termination.
- High availability.

### K8S-16: Troubleshooting

- CrashLoopBackOff.
- ImagePullBackOff.
- ErrImagePull.
- Pending Pods.
- OOMKilled.
- Failed probes.
- Incorrect selectors.
- Service connectivity.
- DNS failures.
- NetworkPolicy restrictions.
- Pending PVC.
- Failed mounts.
- RBAC denial.
- Node NotReady.
- kubelet failures.
- Control plane failures.
- Resource pressure.

### K8S-17: Practical assessments

Independently:

- Create a Deployment.
- Expose a Service.
- Configure a ConfigMap.
- Configure a Secret.
- Perform a rollout restart.
- Perform a rollback.
- Scale an application.
- Configure health probes.
- Configure resource limits.
- Diagnose a failed Pod.
- Resolve Service connectivity.
- Configure persistent storage.
- Configure RBAC.
- Troubleshoot scheduling.
- Recover a disposable cluster.

Certification mapping:

- CKA: cluster architecture, installation and configuration; workloads and scheduling; services and networking; storage; troubleshooting.
- CKAD: application design and build; deployment; observability and maintenance; environment, configuration and security; services and networking.
- CKS: cluster setup, hardening, system security, workload security, supply chain security and runtime monitoring.
- OpenShift EX280: Kubernetes and OpenShift administration foundations.
- AWS SAA: EKS architecture awareness.

---

## DOMAIN 10 — OPENSHIFT

Priority: P0 for routine operations; P1 for administration extensions.

Primary learning month: June.

Target proficiency: L3–L4.

### OCP-01: OpenShift architecture

- OpenShift versus upstream Kubernetes.
- Projects.
- Cluster operators.
- OpenShift console.
- Machine configuration awareness.
- OpenShift authentication.

### OCP-02: oc CLI

- oc login.
- oc project.
- oc get.
- oc describe.
- oc logs.
- oc rsh.
- oc exec.
- oc rollout.
- oc adm awareness.

### OCP-03: Workload management

- Deployments.
- StatefulSets.
- Jobs.
- ImageStreams.
- BuildConfigs where applicable.
- Container images.
- Application configuration.

### OCP-04: Networking

- Services.
- Routes.
- TLS termination.
- Ingress.
- Network policies.
- Internal service discovery.

### OCP-05: Security

- Security Context Constraints.
- Service accounts.
- RBAC.
- Projects.
- Resource quotas.
- OpenShift-specific container permissions.
- Arbitrary user ID considerations.

### OCP-06: Administration

- Cluster operators.
- Node health.
- Resource management.
- Authentication configuration awareness.
- Storage.
- Application access.
- Cluster monitoring.

### OCP-07: Troubleshooting

- Route unavailable.
- SCC admission failure.
- Image pull failure.
- Pod startup failure.
- Resource quota exceeded.
- Permission errors.
- Failed builds.
- Operator degradation awareness.

Certification mapping:

- Red Hat Certified OpenShift Administrator EX280.
- CKA shared Kubernetes competencies.

Use personal OpenShift-compatible labs where feasible.

Do not perform unauthorized changes in workplace environments.

---

## DOMAIN 11 — HELM AND KUSTOMIZE

Priority: P1

Primary learning month: June.

### HLM-01: Helm fundamentals

- Charts.
- Releases.
- Repositories.
- Chart.yaml.
- values.yaml.
- Templates.
- Dependencies.

### HLM-02: Template authoring

- Values.
- Variables.
- Conditionals.
- Loops.
- Helpers.
- Named templates.
- Functions.

### HLM-03: Release lifecycle

- helm install.
- helm upgrade.
- helm rollback.
- helm uninstall.
- helm list.
- helm status.
- helm history.
- helm template.
- helm lint.

### HLM-04: Chart quality

- Environment-specific values.
- Resource configuration.
- Probes.
- Security contexts.
- Secret handling.
- Chart versioning.

### KUS-01: Kustomize

- Base.
- Overlay.
- Patches.
- ConfigMap generators.
- Image customization.
- Environment-specific manifests.

Practical deliverable:

Package the integrated portfolio application as a Helm chart and create development and staging configurations.

Certification mapping:

- CKA: Helm and Kustomize related cluster/application management.
- CKAD: application deployment.
- GitOps certifications: deployment configuration foundations.

---

## DOMAIN 12 — AWS CLOUD ENGINEERING

Priority: P1.

Primary learning month: July.

Target proficiency: L3 for foundational infrastructure.

### AWS-01: Cloud fundamentals

- IaaS.
- PaaS.
- SaaS.
- Regions.
- Availability Zones.
- Edge locations.
- Shared responsibility.
- Elasticity.
- Scalability.
- High availability.
- Fault tolerance.

### AWS-02: IAM

- Users.
- Groups.
- Roles.
- Policies.
- Identity-based policies.
- Resource-based policies.
- Trust policies.
- STS.
- Temporary credentials.
- MFA.
- Least privilege.
- IAM Identity Center awareness.

### AWS-03: VPC

- VPC CIDR.
- Public subnets.
- Private subnets.
- Route tables.
- Internet gateways.
- NAT gateways.
- Security groups.
- Network ACLs.
- VPC endpoints.
- VPC peering.
- Transit Gateway awareness.
- VPC Flow Logs.

### AWS-04: EC2

- Instance types.
- AMIs.
- Key pairs.
- User data.
- Instance profiles.
- EBS.
- Snapshots.
- Elastic IP.
- Systems Manager awareness.
- Instance lifecycle.

### AWS-05: Storage

- S3 buckets.
- Objects.
- Bucket policies.
- Versioning.
- Encryption.
- Lifecycle rules.
- Storage classes.
- EBS.
- EFS.
- Backup concepts.

### AWS-06: Load balancing and scaling

- Application Load Balancer.
- Network Load Balancer.
- Target groups.
- Health checks.
- Auto Scaling Groups.
- Launch templates.
- Scaling policies.

### AWS-07: DNS and delivery

- Route 53.
- Hosted zones.
- Routing policies.
- Health checks.
- CloudFront.
- ACM.
- DNS-based application delivery.

### AWS-08: Databases

- RDS.
- Aurora.
- Multi-AZ.
- Read replicas.
- Backups.
- DynamoDB.
- Database selection trade-offs.

### AWS-09: Containers

- ECR.
- ECS.
- Fargate.
- EKS.
- Managed versus self-managed Kubernetes.
- Container image lifecycle.
- Container service IAM.

### AWS-10: Serverless and integration

- Lambda.
- API Gateway.
- SQS.
- SNS.
- EventBridge.
- Step Functions awareness.
- Event-driven architecture.

### AWS-11: Monitoring and governance

- CloudWatch metrics.
- CloudWatch logs.
- Alarms.
- CloudTrail.
- AWS Config awareness.
- Systems Manager.
- AWS Organizations awareness.

### AWS-12: Security

- KMS.
- Secrets Manager.
- Systems Manager Parameter Store.
- Encryption at rest.
- Encryption in transit.
- WAF.
- Shield awareness.
- GuardDuty awareness.
- Security Hub awareness.

### AWS-13: Cost management

- AWS pricing models.
- On-demand pricing.
- Savings Plans awareness.
- Reserved Instances awareness.
- Spot Instances.
- Cost Explorer.
- AWS Budgets.
- Resource tagging.
- Cost allocation.
- Resource cleanup.

### AWS-14: Architecture

- Well-Architected Framework.
- Secure architecture.
- Resilient architecture.
- High-performing architecture.
- Cost-optimized architecture.
- Operational excellence.
- Sustainability awareness.
- Multi-AZ.
- Multi-region.
- Backup and disaster recovery.
- RTO.
- RPO.

### AWS-15: Advanced optional architecture

- Hybrid connectivity.
- Direct Connect awareness.
- Site-to-Site VPN.
- Multi-account architecture.
- Cross-account IAM.
- Advanced networking.
- Migration strategies.

### AWS-16: Practical assessments

- Configure an AWS budget alert.
- Create a VPC.
- Create public and private subnets.
- Configure routing.
- Configure security groups.
- Launch a small EC2 instance.
- Use an IAM role.
- Configure S3 access.
- Publish a container image to ECR.
- Deploy the portfolio application.
- Inspect logs and metrics.
- Remove all unnecessary resources.

AWS lab safety:

- Prefer local or low-cost exercises.
- Estimate costs before provisioning.
- Never assume a service is free.
- Require explicit user approval before paid provisioning.
- Avoid persistent EKS clusters, NAT gateways and other expensive resources unless specifically approved.
- Include cleanup checklists.
- Budget alerts are not hard spending limits.

Certification mapping:

- AWS Cloud Practitioner: cloud concepts, security and compliance, cloud technology and services, billing and support.
- AWS Solutions Architect Associate: secure, resilient, high-performing and cost-optimized architectures.
- AWS CloudOps Engineer Associate: monitoring, reliability, deployment, automation, security, networking and operational cost/performance.
- AWS Developer Associate: development, security, deployment and troubleshooting.
- AWS DevOps Engineer Professional: SDLC automation, configuration management, IaC, resilience, monitoring, incident response and security.

Advanced certification-specific objectives must remain optional.

---

## DOMAIN 13 — TERRAFORM AND INFRASTRUCTURE AS CODE

Priority: P1.

Primary learning month: August.

Target proficiency: L3.

### TF-01: IaC fundamentals

- Declarative infrastructure.
- Imperative automation.
- Desired state.
- Idempotency.
- Configuration drift.
- Immutable infrastructure.
- Infrastructure lifecycle.

### TF-02: Terraform architecture

- Terraform CLI.
- Providers.
- Resources.
- Data sources.
- Configuration files.
- Dependency graph.
- Registry.

### TF-03: HCL

- Blocks.
- Arguments.
- Expressions.
- Variables.
- Outputs.
- Locals.
- Types.
- Collections.
- Functions.
- Conditional expressions.

### TF-04: Resource lifecycle

- terraform init.
- terraform fmt.
- terraform validate.
- terraform plan.
- terraform apply.
- terraform destroy.
- Resource dependencies.
- Explicit dependencies.
- Lifecycle rules.

### TF-05: State

- State purpose.
- State mapping.
- Local state.
- Remote state.
- State locking.
- Sensitive state.
- State inspection.
- State recovery.
- Drift.
- State security.

### TF-06: Modules

- Root modules.
- Child modules.
- Module inputs.
- Module outputs.
- Module sources.
- Module versioning.
- Reusable infrastructure.

### TF-07: Advanced configuration

- count.
- for_each.
- for expressions.
- Dynamic blocks.
- Variable validation.
- Preconditions.
- Postconditions.
- Sensitive values.
- Provider aliases.

### TF-08: Existing infrastructure

- Import blocks.
- terraform import.
- Moved blocks.
- Refactoring.
- State migration.
- Resource replacement.
- Drift reconciliation.

### TF-09: Team workflows

- Remote backends.
- State access control.
- Code review.
- CI validation.
- Plan review.
- Environment separation.
- Workspaces.
- Version constraints.
- Dependency lockfile.

### TF-10: HCP Terraform awareness

- Remote execution.
- Workspaces.
- Variable sets.
- VCS-driven workflows.
- Run history.
- Policy and governance awareness.

### TF-11: Testing and security

- terraform test.
- Validation.
- Static analysis.
- Secret handling.
- Policy checks.
- Infrastructure security scanning.
- Least-privilege provider credentials.

### TF-12: OpenTofu awareness

- Terraform compatibility concepts.
- OpenTofu workflow.
- Licensing awareness.
- Migration considerations.

### TF-13: Troubleshooting

- Provider authentication failures.
- Invalid configuration.
- Dependency errors.
- State lock issues.
- Resource drift.
- Failed apply.
- Unexpected replacement.
- Remote backend errors.

### TF-14: Practical assessments

- Provision a VPC.
- Provision subnets.
- Provision security groups.
- Provision an EC2 instance.
- Create reusable modules.
- Configure outputs.
- Configure a remote backend.
- Import a disposable resource.
- Detect configuration drift.
- Review a plan.
- Destroy the lab environment.

Certification mapping:

- HashiCorp Terraform Associate: IaC concepts, Terraform purpose, workflow, configuration, modules, state, maintenance and HCP Terraform.
- AWS DevOps Professional: IaC supporting competencies.

---

## DOMAIN 14 — CONFIGURATION MANAGEMENT WITH ANSIBLE

Priority: P2.

Suggested learning window: December 2027 or future.

### ANS-01: Architecture

- Control node.
- Managed nodes.
- Agentless execution.
- Inventory.
- SSH.
- Modules.

### ANS-02: Playbooks

- YAML.
- Plays.
- Tasks.
- Variables.
- Facts.
- Handlers.
- Conditionals.
- Loops.

### ANS-03: Reusability

- Roles.
- Templates.
- Jinja2.
- Collections.
- Galaxy.
- Variable precedence.

### ANS-04: Reliable automation

- Idempotency.
- Check mode.
- Diff mode.
- Error handling.
- Privilege escalation.
- Secrets with Ansible Vault.

### ANS-05: Practical implementation

- Configure a Linux server.
- Install packages.
- Configure a service.
- Deploy an application.
- Apply repeatable server configuration.

Certification mapping:

- RHCE: Ansible-based system administration automation.
- General configuration management competencies.

---

## DOMAIN 15 — OBSERVABILITY

Priority: P1.

Primary learning month: November.

### OBS-01: Observability fundamentals

- Metrics.
- Logs.
- Traces.
- Events.
- Monitoring versus observability.
- White-box monitoring.
- Black-box monitoring.

### OBS-02: Prometheus

- Pull-based collection.
- Exporters.
- Targets.
- Scrape configuration.
- Service discovery.
- Time-series data.
- Labels.
- Counters.
- Gauges.
- Histograms.
- Summaries.

### OBS-03: PromQL

- Selectors.
- rate().
- increase().
- sum().
- avg().
- Aggregation.
- Label grouping.
- Histogram quantiles.
- Recording rules.

### OBS-04: Alerting

- Alert rules.
- Alertmanager.
- Routing.
- Grouping.
- Silencing.
- Alert fatigue.
- Actionable alerts.

### OBS-05: Grafana

- Data sources.
- Dashboards.
- Panels.
- Variables.
- Queries.
- Thresholds.
- Dashboard provisioning.

### OBS-06: Logging

- Structured logging.
- Log levels.
- Log aggregation.
- Correlation IDs.
- Loki awareness.
- LogQL awareness.
- Retention.
- Sensitive-data redaction.

### OBS-07: Distributed tracing

- Traces.
- Spans.
- Trace context.
- OpenTelemetry fundamentals.
- Instrumentation awareness.

### OBS-08: Practical implementation

- Deploy Prometheus.
- Expose application metrics.
- Create a Grafana dashboard.
- Configure an alert.
- Simulate a failure.
- Investigate the failure using metrics and logs.

Certification mapping:

- Prometheus Certified Associate.
- AWS CloudOps Engineer Associate.
- AWS DevOps Engineer Professional.
- CKA troubleshooting and monitoring support.
- SRE foundational competencies.

---

## DOMAIN 16 — GITOPS AND ARGO CD

Priority: P1.

Primary learning month: November.

### GOP-01: GitOps principles

- Declarative configuration.
- Version-controlled desired state.
- Automated reconciliation.
- Pull-based deployment.
- Drift detection.
- Auditability.

### GOP-02: Argo CD architecture

- API server.
- Repository server.
- Application controller.
- Application.
- AppProject.
- Destination.
- Source.

### GOP-03: Application management

- Application creation.
- Sync.
- Health status.
- Manual synchronization.
- Automated synchronization.
- Self-healing.
- Pruning.
- Rollback considerations.

### GOP-04: Configuration patterns

- Helm integration.
- Kustomize integration.
- Environment repositories.
- App-of-apps awareness.
- ApplicationSet awareness.

### GOP-05: Security

- Repository credentials.
- RBAC.
- Project restrictions.
- Secret management.
- Deployment permissions.

### GOP-06: Troubleshooting

- OutOfSync.
- Degraded.
- Repository access failure.
- Invalid manifests.
- Failed synchronization.
- Drift.
- Health check failures.

Practical deliverable:

Deploy the portfolio application through Argo CD and demonstrate drift detection and reconciliation.

Certification mapping:

- Certified GitOps Associate.
- CKAD deployment support.
- Platform Engineering competencies.

---

## DOMAIN 17 — DEVSECOPS AND SECRETS MANAGEMENT

Priority: P1 for foundational security; P2 for advanced implementation.

Integrate foundational security throughout the year.

### SEC-01: Security fundamentals

- Confidentiality.
- Integrity.
- Availability.
- Least privilege.
- Defense in depth.
- Threat modeling.
- Attack surface.
- Trust boundaries.

### SEC-02: Identity and access

- Authentication.
- Authorization.
- RBAC.
- IAM.
- Service identities.
- Short-lived credentials.
- OIDC.
- MFA.

### SEC-03: Secrets management

- Secret lifecycle.
- Rotation.
- Environment variable limitations.
- Secret stores.
- Encryption.
- Access policies.
- Audit logs.

### SEC-04: HashiCorp Vault

- Vault architecture.
- Initialization.
- Sealing and unsealing concepts.
- Authentication methods.
- Policies.
- Tokens.
- Leases.
- KV secrets engine.
- Dynamic secrets.
- Secret revocation.
- Audit devices.
- Vault Agent awareness.

### SEC-05: Software supply chain

- Dependency scanning.
- Container image scanning.
- SBOM.
- Artifact integrity.
- Image signing awareness.
- Provenance.
- Dependency pinning.

### SEC-06: Pipeline security

- Credential protection.
- Secret scanning.
- SAST awareness.
- DAST awareness.
- Dependency scanning.
- Approval gates.
- Runner isolation.

### SEC-07: Kubernetes security

- RBAC.
- Security contexts.
- Pod Security Standards.
- NetworkPolicy.
- Secret protection.
- Admission control.
- Image scanning.
- Runtime security awareness.

### SEC-08: Cloud security

- IAM.
- Network isolation.
- Encryption.
- Audit logging.
- Secure storage.
- Key management.
- Security monitoring.

Certification mapping:

- HashiCorp Vault Associate.
- CKS.
- AWS Cloud Practitioner.
- AWS SAA.
- AWS DevOps Professional.
- GitHub Actions security objectives.

---

## DOMAIN 18 — SITE RELIABILITY ENGINEERING

Priority: P1 for fundamentals.

Primary learning month: November.

### SRE-01: Reliability principles

- Reliability.
- Availability.
- Durability.
- Scalability.
- Fault tolerance.
- Resilience.

### SRE-02: Service objectives

- SLI.
- SLO.
- SLA.
- Error budgets.
- Availability calculations.
- Latency percentiles.
- Throughput.
- Error rates.

### SRE-03: Incident management

- Incident severity.
- Triage.
- Escalation.
- Incident communication.
- Mitigation.
- Recovery.
- Root cause analysis.
- Blameless postmortems.

### SRE-04: Operational metrics

- MTTD.
- MTTR.
- Incident frequency.
- Change failure rate.
- Deployment frequency.
- Change lead time.
- Failed deployment recovery time.
- Deployment rework awareness.

### SRE-05: Toil reduction

- Identifying repetitive work.
- Measuring manual effort.
- Automation.
- Self-service.
- Runbooks.
- Preventive engineering.

### SRE-06: Reliability patterns

- Retries.
- Exponential backoff.
- Timeouts.
- Circuit breakers.
- Rate limiting.
- Graceful degradation.
- Redundancy.
- Health checks.

### SRE-07: Capacity planning

- Resource utilization.
- Bottlenecks.
- Scaling.
- Capacity forecasting.
- Load testing fundamentals.

Practical deliverable:

Create a service SLO, monitoring dashboard, alerting rule, incident runbook and postmortem for the portfolio application.

---

## DOMAIN 19 — DEVOPS SYSTEM DESIGN

Priority: P1.

Primary learning month: September.

Target proficiency: L3 for foundational infrastructure design.

### ARC-01: Architecture fundamentals

- Functional requirements.
- Non-functional requirements.
- Constraints.
- Assumptions.
- Trade-offs.
- Architecture diagrams.
- Architecture decision records.

### ARC-02: Application architecture

- Monolith.
- Modular monolith.
- Microservices.
- Stateless services.
- Stateful services.
- APIs.
- Databases.
- Caching.
- Message queues.

### ARC-03: Scalability

- Vertical scaling.
- Horizontal scaling.
- Load balancing.
- Autoscaling.
- Database scaling.
- Read replicas.
- Caching.
- Asynchronous processing.

### ARC-04: Availability

- Single points of failure.
- Redundancy.
- Health checks.
- Multi-AZ.
- Failover.
- Active-active.
- Active-passive.

### ARC-05: Disaster recovery

- Backup.
- Restore.
- RTO.
- RPO.
- Backup and restore strategy.
- Pilot light.
- Warm standby.
- Multi-site recovery.

### ARC-06: Deployment strategies

- Rolling deployment.
- Recreate.
- Blue-green.
- Canary.
- Feature flags.
- Rollback.
- Database migration considerations.

### ARC-07: Infrastructure architecture

- Network segmentation.
- Public and private subnets.
- Ingress.
- Egress.
- Identity.
- Secrets.
- Logging.
- Monitoring.
- Infrastructure as Code.

### ARC-08: CI/CD architecture

- Source control.
- Build pipelines.
- Artifact management.
- Test environments.
- Deployment pipelines.
- Approval gates.
- Supply chain security.
- GitOps.

### ARC-09: Architecture trade-offs

- Cost versus availability.
- Managed versus self-managed.
- Complexity versus maintainability.
- Security versus convenience.
- Portability versus cloud-native integration.

### ARC-10: Design exercises

- Highly available web application.
- Secure CI/CD platform.
- Kubernetes deployment platform.
- Multi-environment infrastructure.
- Monitoring platform.
- Disaster recovery solution.

Certification mapping:

- AWS Solutions Architect Associate.
- AWS DevOps Engineer Professional.
- General senior DevOps and Platform Engineering interviews.

---

## DOMAIN 20 — HYBRID CLOUD AND MULTI-CLOUD

Priority: P2.

Suggested learning window: September conceptual overview, deeper learning in future.

### MCL-01: Deployment models

- On-premises.
- Public cloud.
- Private cloud.
- Hybrid cloud.
- Multi-cloud.

### MCL-02: Connectivity

- VPN.
- Dedicated connectivity.
- Private networks.
- Routing.
- DNS.
- Identity federation.

### MCL-03: Portability

- Containers.
- Kubernetes.
- Terraform.
- OpenTofu.
- Cloud-specific managed services.
- Vendor lock-in.

### MCL-04: Architecture trade-offs

- Operational complexity.
- Data residency.
- Latency.
- Cost.
- Governance.
- Security.
- Reliability.

### MCL-05: Cloud service comparison

Conceptual comparisons between AWS, Azure and Google Cloud for:

- Compute.
- Networking.
- Storage.
- Identity.
- Kubernetes.
- Monitoring.
- Databases.

Do not require practical multi-cloud implementation in the core 2027 plan.

Certification mapping:

- Azure Administrator Associate.
- Google Associate Cloud Engineer.
- AWS Solutions Architect Associate supporting architecture knowledge.

---

## DOMAIN 21 — PLATFORM ENGINEERING

Priority: P2.

### PLT-01: Platform Engineering fundamentals

- Internal developer platforms.
- Developer experience.
- Golden paths.
- Self-service.
- Standardization.
- Platform as a product.

### PLT-02: Platform capabilities

- Application templates.
- CI/CD templates.
- Environment provisioning.
- Service catalogs.
- Developer portals.
- Infrastructure abstractions.

### PLT-03: Platform governance

- Policy.
- Security guardrails.
- Access management.
- Cost governance.
- Observability.
- Reliability.

### PLT-04: Optional proof of concept

Create a reusable application template containing:

- Source repository structure.
- Dockerfile.
- CI pipeline.
- Kubernetes manifests.
- Helm chart.
- Monitoring configuration.
- Documentation.

Backstage and Crossplane may be included as future awareness topics.

Do not introduce them as mandatory 2027 implementation requirements.

---

## DOMAIN 22 — AIOPS AND ENGINEERING INNOVATION

Priority: P2.

### AIO-01: AIOps concepts

- Event correlation.
- Alert deduplication.
- Log classification.
- Anomaly detection.
- Incident summarization.
- Predictive maintenance awareness.

### AIO-02: Data preparation

- Structured logs.
- Event normalization.
- Synthetic datasets.
- Data quality.
- Labeling.
- Sensitive-data removal.

### AIO-03: Rule-based automation

- Pattern matching.
- Error categorization.
- Thresholds.
- Incident routing.
- Diagnostic recommendations.

### AIO-04: Optional machine learning awareness

- Classification.
- Clustering.
- Anomaly detection.
- Evaluation.
- False positives.
- False negatives.

### AIO-05: Safe proof of concept

Build a local log classification utility using synthetic logs.

Begin with deterministic rules.

Optional machine learning extension only after core goals are complete.

Do not transmit employer logs to external AI services.

---

# SECTION 8 — MONTHLY TECHNICAL ROADMAP

Use the following initial active schedule.

The full curriculum is larger than the annual learning capacity.

Only schedule priority topics that fit within the allocated hours.

## January — Linux

Allocation: 20 hours.

Week 1:
- Baseline assessment.
- Linux environment setup.
- Filesystem fundamentals.

Week 2:
- Permissions.
- Users.
- Processes.

Week 3:
- Services.
- Logs.
- Storage.
- Memory.

Week 4:
- Troubleshooting.
- Three Bash scripts.
- Independent assessment.
- Monthly review.

## February — Networking and Bash

Allocation: 20 hours.

Week 1:
- IP addressing.
- Subnets.
- Routing.

Week 2:
- TCP.
- DNS.
- HTTP.
- TLS.

Week 3:
- Bash variables.
- Control flow.
- Functions.
- Text processing.

Week 4:
- Networking troubleshooting.
- Shell automation.
- Assessment.

## March — Python

Allocation: 20 hours.

Week 1:
- Variables.
- Strings.
- Collections.

Week 2:
- Conditions.
- Loops.
- Functions.

Week 3:
- Files.
- JSON.
- YAML.
- Exceptions.

Week 4:
- APIs.
- Automation scripts.
- Coding assessment.

## April — Docker

Allocation: 20 hours.

Week 1:
- Container fundamentals.
- Image management.

Week 2:
- Dockerfiles.
- Multi-stage builds.

Week 3:
- Networking.
- Volumes.
- Compose.

Week 4:
- Containerized Python application.
- Troubleshooting.
- Assessment.

## May — CI/CD

Allocation: 22 hours.

Week 1:
- Groovy.
- Jenkins architecture.

Week 2:
- Declarative Jenkins pipelines.

Week 3:
- GitHub Actions workflows.

Week 4:
- Pipeline security.
- Troubleshooting.
- Independent implementation.

## June — Kubernetes and OpenShift

Allocation: 24 hours.

Week 1:
- Architecture.
- Local cluster.
- kubectl.

Week 2:
- Deployments.
- Services.
- Configuration.

Week 3:
- Probes.
- Resources.
- Scheduling.
- Storage.

Week 4:
- Troubleshooting.
- OpenShift CLI.
- Helm fundamentals.

## July — AWS

Allocation: 22 hours.

Week 1:
- Cloud fundamentals.
- IAM.
- Budget controls.

Week 2:
- VPC.
- Subnets.
- Routing.

Week 3:
- EC2.
- S3.
- Security groups.

Week 4:
- Application deployment.
- ECR.
- Monitoring.
- Cleanup.

## August — Terraform

Allocation: 22 hours.

Week 1:
- HCL.
- Providers.
- Resources.

Week 2:
- Variables.
- Outputs.
- State.

Week 3:
- Modules.
- Remote state.
- Infrastructure lifecycle.

Week 4:
- Independent AWS provisioning.
- Troubleshooting.
- Cleanup.

## September — System Design and Technical Readiness

Allocation: 22 hours.

Week 1:
- Availability.
- Scalability.

Week 2:
- Security.
- Disaster recovery.

Week 3:
- Architecture documentation.
- Deployment strategies.

Week 4:
- Full technical assessment.
- Mock interview.
- Kubernetes timed practice.
- Gap analysis.

## October — CKA

Allocation: 22 hours.

Week 1:
- Cluster architecture.
- Maintenance.

Week 2:
- Networking.
- Storage.

Week 3:
- Scheduling.
- Troubleshooting.

Week 4:
- Timed practice.
- Readiness assessment.

## November — Observability and GitOps

Allocation: 16 hours.

Prioritize CKA examination preparation if readiness remains insufficient.

Otherwise:

- Prometheus.
- Grafana.
- Alerting.
- Argo CD.
- GitOps.
- SRE fundamentals.

## December — Consolidation

Allocation: 12 hours.

- Final practical assessments.
- Portfolio documentation.
- Technical gap review.
- Certification buffer.
- Annual technical review.
- Future curriculum planning.

Total: 242 hours.

The weekly breakdown is a proposed sequence, not a requirement that every month contains exactly four calendar weeks.

Generate actual calendar dates and distribute workload appropriately.

If detailed activity estimates exceed the monthly allocation, surface the conflict and defer lower-priority activities.

Do not silently overbook the calendar.

---

# SECTION 9 — PRACTICAL LAB LIBRARY

Seed a minimum of 40 meaningful practical assessment scenarios.

The following are required starter scenarios.

## Linux

LAB-001: Investigate a failed systemd service.

LAB-002: Diagnose high CPU utilization.

LAB-003: Diagnose memory pressure.

LAB-004: Diagnose disk or inode exhaustion.

LAB-005: Resolve a file permission problem.

## Networking

LAB-006: Diagnose DNS resolution failure.

LAB-007: Investigate connection refused.

LAB-008: Investigate connection timeout.

LAB-009: Diagnose an expired or invalid TLS certificate.

LAB-010: Investigate reverse proxy HTTP errors.

## Bash and Python

LAB-011: Write a service health script.

LAB-012: Parse a log file.

LAB-013: Process JSON data.

LAB-014: Build an API health checker.

LAB-015: Implement retries, timeouts and error handling.

## Git and CI/CD

LAB-016: Resolve a Git merge conflict.

LAB-017: Recover a lost Git commit.

LAB-018: Create a Jenkins pipeline.

LAB-019: Troubleshoot a failed Jenkins pipeline.

LAB-020: Create and troubleshoot a GitHub Actions workflow.

## Docker

LAB-021: Build a Dockerfile from scratch.

LAB-022: Optimize a container image.

LAB-023: Diagnose a failed container.

LAB-024: Resolve container networking or storage problems.

## Kubernetes

LAB-025: Deploy and expose an application.

LAB-026: Diagnose CrashLoopBackOff.

LAB-027: Diagnose ImagePullBackOff.

LAB-028: Diagnose a Pending Pod.

LAB-029: Resolve Service connectivity.

LAB-030: Resolve failed health probes.

LAB-031: Resolve storage binding issues.

LAB-032: Configure and troubleshoot RBAC.

LAB-033: Perform rollout, restart and rollback.

LAB-034: Diagnose node or cluster component failure in a disposable lab.

## AWS

LAB-035: Build a basic VPC architecture.

LAB-036: Diagnose EC2 connectivity.

LAB-037: Configure secure application deployment and IAM.

## Terraform

LAB-038: Provision infrastructure independently.

LAB-039: Diagnose state or configuration drift.

LAB-040: Refactor infrastructure into reusable modules and safely destroy the lab.

Additional optional labs:

- Helm packaging.
- OpenShift routes.
- OpenShift SCC troubleshooting.
- Prometheus monitoring.
- Grafana dashboard.
- Argo CD synchronization.
- Vault secrets.
- Ansible configuration.
- SRE incident simulation.
- System design.

Each lab must include:

- Scenario.
- Objective.
- Prerequisites.
- Estimated duration.
- Environment setup.
- Initial state.
- Problem symptoms.
- Constraints.
- Acceptance criteria.
- Progressive hints.
- Reference solution.
- Verification steps.
- Cleanup steps.
- Common mistakes.
- Related curriculum topics.
- Related certifications.
- Related interview questions.

Reference solutions must be hidden during independent assessments.

Provide a repeatable local lab setup where practical.

Never execute destructive commands automatically.

---

# SECTION 10 — COMMAND MASTERY CENTER

Create a dedicated CLI practice module.

Support command collections for:

- Linux.
- Networking.
- Git.
- Bash.
- Docker.
- Jenkins CLI awareness.
- kubectl.
- oc.
- Helm.
- AWS CLI.
- Terraform.
- Ansible.
- Argo CD.

Each command record must contain:

- Command.
- Purpose.
- Syntax.
- Common options.
- Practical example.
- Expected output description.
- Common errors.
- Related scenario.
- Safety classification.
- Last practiced date.
- Recall score.

Support practice modes:

- Describe the command.
- Recall the command from a scenario.
- Predict the output.
- Identify an incorrect command.
- Select the safest command.
- Troubleshoot command failure.

Example:

Question:
How do you restart a Kubernetes Deployment without deleting it?

Expected answer:
kubectl rollout restart deployment/<deployment-name>

Follow-up:
How do you verify the rollout?

Expected answer:
kubectl rollout status deployment/<deployment-name>

Include namespace and context awareness.

Do not require exact string matching when multiple technically valid solutions exist.

Do not execute arbitrary commands from the web application.

---

# SECTION 11 — INTEGRATED PORTFOLIO PROJECT

Project name:

Cloud-Native DevOps Delivery Platform.

The project must evolve throughout 2027.

Use one small Python web application as the workload.

## Phase 1 — January

- Linux development environment.
- Git repository.
- Basic health and diagnostic scripts.

## Phase 2 — February

- Network diagnostic utilities.
- Bash automation.

## Phase 3 — March

- Python application.
- REST endpoint.
- Health endpoint.
- Logging.
- Unit tests.

## Phase 4 — April

- Dockerfile.
- Multi-stage build.
- Docker Compose.
- Non-root execution.

## Phase 5 — May

- Jenkins pipeline.
- GitHub Actions workflow.
- Automated tests.
- Image build.
- Artifact publication.

## Phase 6 — June

- Local Kubernetes deployment.
- Service.
- ConfigMap.
- Secret.
- Probes.
- Resource limits.
- Helm chart.

## Phase 7 — July

- AWS architecture.
- Small cloud deployment.
- IAM.
- Networking.
- Monitoring.
- Cleanup.

## Phase 8 — August

- Terraform modules.
- Repeatable infrastructure.
- State management.
- Infrastructure lifecycle.

## Phase 9 — September

- Architecture diagram.
- Security review.
- Deployment strategy.
- Disaster recovery plan.
- Technical demonstration.

## Phase 10 — October

- Kubernetes troubleshooting.
- Failure simulation.
- Recovery runbooks.

## Phase 11 — November

- Prometheus.
- Grafana.
- Argo CD.
- SLO.
- Alerting.

## Phase 12 — December

- Final documentation.
- Technical demonstration.
- Portfolio release.
- Lessons learned.

Each project milestone must have measurable acceptance criteria.

A milestone cannot be validated solely by attaching a repository URL.

Require an explanation, practical demonstration or assessment evidence.

The SkillForge application itself may optionally be used as a secondary deployment workload.

Do not make developing SkillForge a second mandatory annual portfolio project.

---

# SECTION 12 — CERTIFICATION CENTER

CKA remains the primary certification.

Additional certifications are optional and must not reduce core roadmap completion.

## Initial certification catalog

### Primary

1. Certified Kubernetes Administrator.
   - Preparation: June–October 2027.
   - Target examination: October–November 2027.
   - December buffer.

### Optional high priority

2. HashiCorp Certified Terraform Associate.
   - Preparation: August–September.
   - Optional examination: September–October.
   - Estimated additional exam preparation: 15 hours.

3. AWS Certified Solutions Architect Associate.
   - Preparation: July–November.
   - Optional examination: December 2027 or Q1 2028.
   - Estimated additional exam preparation: 45 hours.

### Optional medium priority

4. RHCSA.
   - Foundation preparation: January–March.
   - Optional examination: April–June or later.
   - Additional estimate: 35 hours.

5. GitHub Actions certification.
   - Preparation: May–June.
   - Optional examination: June–July.
   - Additional estimate: 12 hours.

6. Red Hat Certified OpenShift Administrator EX280.
   - Preparation: June onward.
   - Optional examination: Q4 2027 or 2028.
   - Additional estimate: 30 hours.

### Optional low priority

7. AWS Certified Cloud Practitioner.
   - Preparation: June–July.
   - Optional examination: August.
   - Additional estimate: 15 hours.
   - Allow syllabus completion without examination.

8. GitHub Foundations.
   - Optional early-year certification.
   - No committed examination date.

### Stretch and future

9. Certified Kubernetes Application Developer.

10. Certified Kubernetes Security Specialist.

11. HashiCorp Vault Associate.

12. Red Hat Certified Engineer.

13. AWS Certified CloudOps Engineer Associate.

14. AWS Certified Developer Associate.

15. AWS Certified DevOps Engineer Professional.

16. Prometheus Certified Associate.

17. Certified GitOps Associate.

18. FinOps Certified Practitioner.

19. Azure Administrator Associate.

20. Google Associate Cloud Engineer.

21. Kubernetes and Cloud Native Associate.

22. Kubernetes and Cloud Native Security Associate.

Future certifications remain catalog-only unless explicitly activated.

Do not treat them as overdue annual goals.

---

# SECTION 13 — CERTIFICATION OBJECTIVE MAPPING

Implement certification objectives as independent database entities.

Each objective must support:

- Certification identifier.
- Official objective identifier, if available.
- Official objective title.
- Objective description.
- Objective weight, if officially published.
- Objective version.
- Source URL.
- Verification date.
- Verification status.
- Mapped curriculum topics.
- Mapped practical labs.
- Mapped project milestones.
- Required assessments.
- Coverage status.
- Practical readiness status.

Use the following domain-level mapping as the initial mapping framework.

## CKA

Cluster architecture, installation and configuration:
- K8S-01.
- K8S-02.
- K8S-12.
- K8S-13.
- K8S-14.
- HLM-01 to HLM-04.
- KUS-01.

Workloads and scheduling:
- K8S-04.
- K8S-05.
- K8S-06.
- K8S-07.
- K8S-08.
- K8S-09.
- K8S-15.

Services and networking:
- NET-01 to NET-10.
- K8S-10.
- Relevant Gateway API and Ingress topics.

Storage:
- LNX-07.
- K8S-11.

Troubleshooting:
- LNX-05 to LNX-11.
- NET-10.
- K8S-16.
- K8S-17.
- LAB-025 to LAB-034.

## CKAD

Application design and build:
- DKR-01 to DKR-04.
- K8S-04.
- K8S-05.

Application deployment:
- K8S-06.
- HLM-01 to HLM-04.
- KUS-01.
- ARC-06.

Application observability and maintenance:
- K8S-08.
- K8S-16.
- OBS-01.
- OBS-06.

Application environment, configuration and security:
- K8S-07.
- K8S-08.
- K8S-12.
- SEC-03.
- SEC-07.

Services and networking:
- K8S-10.
- NET-05 to NET-10.

## CKS

Cluster setup and hardening:
- K8S-02.
- K8S-12.
- K8S-13.
- SEC-07.

System hardening:
- LNX-10.
- SEC-01.
- SEC-02.

Workload security:
- DKR-09.
- K8S-12.
- SEC-07.

Supply chain security:
- SEC-05.
- SEC-06.
- GHA-06.
- JEN-05.

Runtime monitoring:
- OBS-01.
- OBS-06.
- SEC-07.

Create additional security-specific topics for any verified official objectives not covered.

## AWS Cloud Practitioner

Cloud concepts:
- AWS-01.
- AWS-14.

Security and compliance:
- AWS-02.
- AWS-12.
- SEC-01.
- SEC-02.

Cloud technology and services:
- AWS-03 to AWS-11.

Billing, pricing and support:
- AWS-13.
- Add AWS Support plan awareness.

## AWS Solutions Architect Associate

Secure architectures:
- AWS-02.
- AWS-03.
- AWS-05.
- AWS-12.
- SEC-08.

Resilient architectures:
- AWS-06.
- AWS-08.
- AWS-10.
- AWS-14.
- ARC-04.
- ARC-05.

High-performing architectures:
- AWS-04 to AWS-10.
- ARC-03.

Cost-optimized architectures:
- AWS-13.
- AWS-14.
- ARC-09.

## AWS CloudOps Engineer Associate

Monitoring and operational analysis:
- AWS-11.
- OBS-01 to OBS-06.

Reliability and continuity:
- AWS-06.
- AWS-08.
- AWS-14.
- ARC-05.

Deployment and automation:
- AWS-04.
- AWS-09.
- TF-01 to TF-14.
- BSH-06.
- PY-08.

Security:
- AWS-02.
- AWS-12.
- SEC-08.

Networking:
- AWS-03.
- AWS-06.
- AWS-07.
- NET-01 to NET-10.

Cost and performance:
- AWS-13.
- SRE-07.

## AWS Developer Associate

Application development:
- PY-09.
- PY-14.
- AWS-08.
- AWS-10.

Security:
- AWS-02.
- AWS-12.
- SEC-02.
- SEC-03.

Deployment:
- AWS-09.
- GHA-05.
- JEN-06.

Troubleshooting and optimization:
- AWS-11.
- OBS-01.
- PY-05.
- PY-11.

Add certification-specific AWS SDK, serverless and deployment topics when activated.

## AWS DevOps Engineer Professional

SDLC automation:
- JEN-01 to JEN-08.
- GHA-01 to GHA-08.
- ARC-08.

Configuration management and IaC:
- TF-01 to TF-14.
- ANS-01 to ANS-05.

Resilient cloud solutions:
- AWS-14.
- ARC-03 to ARC-05.
- SRE-06.

Monitoring and logging:
- AWS-11.
- OBS-01 to OBS-08.

Incident response:
- SRE-03.
- SRE-04.
- SRE-05.

Security and compliance:
- AWS-12.
- SEC-01 to SEC-08.

Add AWS-native automation and deployment service objectives after official verification.

## Terraform Associate

Infrastructure as Code:
- TF-01.

Terraform purpose and architecture:
- TF-02.

Core workflow:
- TF-03.
- TF-04.

Configuration:
- TF-03.
- TF-07.

Modules:
- TF-06.

State:
- TF-05.
- TF-08.
- TF-09.

Maintenance and troubleshooting:
- TF-11.
- TF-13.
- TF-14.

HCP Terraform:
- TF-10.

## Vault Associate

Vault architecture:
- SEC-04.

Authentication and authorization:
- SEC-02.
- SEC-04.

Tokens and leases:
- SEC-04.

Secrets engines:
- SEC-03.
- SEC-04.

Policies:
- SEC-04.

Secret lifecycle:
- SEC-03.
- SEC-04.

Operational concepts:
- SEC-04.

Expand individual Vault objectives after official verification.

## RHCSA

Essential tools:
- LNX-02.
- LNX-04.
- BSH-01 to BSH-04.

Shell scripting:
- BSH-01 to BSH-07.

Running systems:
- LNX-05.
- LNX-06.
- LNX-08.
- LNX-11.

Storage:
- LNX-07.

Filesystems:
- LNX-02.
- LNX-07.

System deployment and maintenance:
- LNX-08.
- LNX-09.

Users and groups:
- LNX-03.

Security:
- LNX-10.

Networking:
- NET-01 to NET-10.

## RHCE

Ansible automation:
- ANS-01 to ANS-05.

Linux administration:
- LNX-01 to LNX-12.

System automation:
- BSH-06.
- ANS-04.
- ANS-05.

## OpenShift EX280

OpenShift administration:
- OCP-01.
- OCP-02.
- OCP-06.

Application deployment:
- OCP-03.
- K8S-04 to K8S-08.

Networking:
- OCP-04.
- K8S-10.

Security:
- OCP-05.
- K8S-12.

Troubleshooting:
- OCP-07.
- K8S-16.

## GitHub Actions

Workflow authoring:
- GHA-01.
- GHA-02.
- GHA-03.

Workflow consumption and reuse:
- GHA-04.

Deployment:
- GHA-05.

Security:
- GHA-06.

Maintenance and troubleshooting:
- GHA-07.
- GHA-08.

Add enterprise runner and workflow administration topics if required by the verified exam version.

## GitHub Foundations

Git fundamentals:
- GIT-01 to GIT-04.

Collaboration:
- GIT-05.

Repository security:
- GIT-06.

Add GitHub platform administration and collaboration objectives as needed.

## Prometheus Certified Associate

Observability:
- OBS-01.

Prometheus architecture:
- OBS-02.

PromQL:
- OBS-03.

Alerting:
- OBS-04.

Practical monitoring:
- OBS-08.

## Certified GitOps Associate

GitOps principles:
- GOP-01.

Desired state and reconciliation:
- GOP-02.
- GOP-03.

GitOps workflows:
- GOP-04.
- GIT-05.

Security and troubleshooting:
- GOP-05.
- GOP-06.

## KCNA

Kubernetes fundamentals:
- K8S-01 to K8S-07.

Container orchestration:
- DKR-01.
- K8S-05.

Cloud-native architecture:
- ARC-01.
- ARC-02.
- ARC-03.

Observability:
- OBS-01.

Application delivery:
- GOP-01.
- GHA-01.
- JEN-02.

## KCSA

Cloud-native security:
- SEC-01.
- SEC-02.

Kubernetes security:
- K8S-12.
- SEC-07.

Supply chain security:
- SEC-05.
- SEC-06.

Threat modeling:
- SEC-01.

## FinOps Certified Practitioner

Cloud cost fundamentals:
- AWS-13.

Architecture cost trade-offs:
- ARC-09.

Add FinOps-specific topics for allocation, forecasting, budgeting, unit economics, optimization and operating model after official verification.

## Azure Administrator Associate

Map transferable foundations:

- NET-01 to NET-10.
- AWS-01.
- SEC-01.
- SEC-02.
- ARC-07.

Create a future Azure-specific curriculum covering identity, governance, storage, compute, virtual networking and monitoring.

Do not mark Azure-specific objectives complete using AWS evidence alone.

## Google Associate Cloud Engineer

Map transferable foundations:

- NET-01 to NET-10.
- AWS-01.
- SEC-01.
- SEC-02.
- K8S-01.
- ARC-07.

Create a future GCP-specific curriculum covering projects, IAM, billing, compute, networking, storage, GKE and operations.

Do not mark GCP-specific objectives complete using AWS evidence alone.

---

# SECTION 14 — OFFICIAL CERTIFICATION VERIFICATION

The mappings above are curriculum alignment frameworks, not verified exhaustive official examination blueprints.

Before finalizing certification-specific seed data:

1. Retrieve the latest publicly available official examination guide from the certification provider if internet access is available.

2. Record:
   - Official exam name.
   - Exam code.
   - Exam version.
   - Official objective identifiers.
   - Official objective titles.
   - Published objective weights.
   - Prerequisites.
   - Source URL.
   - Verification date.

3. Map every published objective to the most granular applicable curriculum topics.

4. Identify objectives without sufficient curriculum coverage.

5. Create certification-specific supplementary topics for uncovered objectives.

6. Distinguish:
   - Direct official objective mapping.
   - Supporting prerequisite knowledge.
   - Partial coverage.
   - No coverage.

7. Produce a certification coverage report.

8. Do not mark a certification blueprint as fully mapped unless every published objective has been accounted for.

9. If internet access is unavailable:
   - Preserve the provisional mappings.
   - Mark official verification as pending.
   - Do not fabricate official objectives or weights.
   - Document the blocker.
   - Allow manual objective import.

Use official sources preferentially:

- Linux Foundation and CNCF.
- AWS Certification.
- HashiCorp Developer.
- Red Hat Training and Certification.
- GitHub Certifications.
- Microsoft Learn.
- Google Cloud Certification.
- FinOps Foundation.

Create a curriculum coverage matrix export containing:

Certification | Exam version | Official objective | Curriculum topic | Lab | Assessment | Coverage type | Verification status.

Support updating examination versions without deleting historical preparation records.

Do not invent current fees, official passing scores or examination dates.

---

# SECTION 15 — CERTIFICATION READINESS AND TIMELINES

## Minimum scenario

- CKA.

## Target scenario

- CKA.
- Terraform Associate.

## Stretch scenario

- CKA.
- Terraform Associate.
- AWS Solutions Architect Associate.

## Additional optional scenario

Any other selectively activated certification.

Certification readiness must consider:

- Curriculum coverage.
- Practical implementation.
- Independent troubleshooting.
- Mock examination performance.
- Prerequisite completion.
- Remaining preparation effort.

Default CKA personal readiness gate:

- Two timed mock assessments at 80% or above.
- Independent workload administration.
- Independent networking troubleshooting.
- Independent storage troubleshooting.
- Independent cluster troubleshooting.

The 80% threshold is a personal preparation target, not an official passing score.

Terraform Associate readiness:

- Independently write Terraform configuration.
- Use variables and outputs.
- Implement reusable modules.
- Explain state and locking.
- Review plans.
- Diagnose drift.
- Provision and destroy a disposable environment.

AWS SAA readiness:

- Explain secure architecture.
- Explain resilient architecture.
- Select suitable AWS services.
- Explain networking and IAM.
- Explain cost trade-offs.
- Complete configurable mock assessments.

Additional optional certifications must have configurable readiness gates.

Additional certification workload must be tracked separately.

Do not duplicate time spent on shared curriculum.

Do not activate additional preparation that exceeds available capacity without explicit confirmation.

---

# SECTION 16 — SKILL PROFICIENCY AND ASSESSMENT

Use the following scale:

L0:
No exposure.

L1:
Conceptual understanding.

L2:
Can perform with assistance.

L3:
Can implement independently.

L4:
Can troubleshoot and explain independently.

L5:
Can design, optimize and mentor.

Track separately:

- Self-assessed level.
- Validated level.
- Target level.
- Assessment evidence.
- Confidence.
- Last practice.
- Last independent demonstration.
- Revision status.

Provisional targets:

Linux: L4.
Networking: L3.
Git: L4.
Bash: L3.
Python: L3.
Groovy: L3.
Jenkins: L4 for routine operations.
GitHub Actions: L3.
Docker: L4.
Kubernetes: L4 for routine operations.
OpenShift: L3–L4.
Helm: L3.
AWS: L3 for foundational infrastructure.
Terraform: L3.
Prometheus: L2.
Grafana: L2.
Argo CD: L2.
System design: L3.
SRE: L2.
Ansible: L1–L2 optional.
Vault: L1–L2 optional.
Hybrid cloud: L1 optional.
Multi-cloud: L1 optional.
Platform Engineering: L1 optional.
AIOps: L1 optional.

Do not automatically assign validated proficiency based on course completion.

## Competency validation

L1:
- Explain concepts accurately.

L2:
- Complete a guided exercise.

L3:
- Complete an implementation independently.

L4:
- Complete implementation and troubleshooting assessments independently and explain the root cause.

L5:
- Provide design, optimization and knowledge-sharing evidence.

Allow repeated assessments.

Track regression or stale knowledge separately.

Do not silently lower historical validated levels because a skill has not recently been practiced.

---

# SECTION 17 — AI INDEPENDENCE

This is a core product feature.

Classify technical activities:

A:
Completed independently without AI.

B:
Completed with AI hints.

C:
Completed using AI-generated solutions and understood the result.

D:
Used AI-generated solutions without sufficient understanding.

E:
Unresolved or escalated.

Track:

- Initial hypothesis.
- Independent investigation duration.
- Documentation consulted.
- Commands attempted.
- AI assistance type.
- Final solution.
- Understanding.
- Independent reproduction.
- Lessons learned.

Formula:

AI independence rate =
Category A completed eligible routine activities /
All completed eligible routine activities × 100.

Exclude unresolved activities from the denominator but report them separately.

Allow critical production incidents to be explicitly excluded.

Report exclusions.

Display insufficient data when the denominator is zero.

Monthly targets:

January: 25%.
February: 30%.
March: 40%.
April: 45%.
May: 50%.
June: 60%.
July: 65%.
August: 70%.
September: 75%.
October: 75%.
November: 80%.
December: 80%.

January target is not the user's measured baseline.

Establish the actual baseline through initial records.

Provide an optional 20-minute independent investigation timer.

Do not enforce independent investigation delays during production emergencies.

Provide a separate independent reproduction rate.

Never integrate an AI chatbot in the initial release.

---

# SECTION 18 — INTERVIEW PREPARATION

Seed a minimum of 155 distinct, substantive technical interview questions.

Distribution:

- Linux: 20.
- Networking: 15.
- Python and Bash: 25.
- Git and CI/CD: 20.
- Docker: 15.
- Kubernetes and OpenShift: 25.
- AWS: 15.
- Terraform: 10.
- System design: 10.

Include:

- Definitions.
- Command recall.
- Practical implementation.
- Troubleshooting.
- Scenario-based questions.
- Architecture trade-offs.
- Coding exercises.
- Experience-based explanations.

Every question must include:

- Question.
- Topic identifier.
- Difficulty.
- Expected answer.
- Key answer points.
- Practical example.
- Common mistakes.
- Follow-up questions.
- Related lab.
- Related certification.
- Personal answer.
- Confidence.
- Attempt history.
- Revision date.

Do not generate duplicate questions with superficial wording differences.

Example questions:

- What is the difference between free memory and available memory?
- How would you troubleshoot a full filesystem when du and df disagree?
- How does DNS resolution work?
- What is the difference between connection refused and timeout?
- How do Python f-strings work?
- How would you safely execute a subprocess in Python?
- What is the difference between Git merge and rebase?
- How do Jenkins declarative and scripted pipelines differ?
- How do GitHub Actions jobs exchange outputs?
- What is the difference between Docker CMD and ENTRYPOINT?
- How do you restart a Kubernetes Deployment?
- How do you troubleshoot CrashLoopBackOff?
- What happens when a Kubernetes Service selector is incorrect?
- What is the difference between readiness and liveness probes?
- How do security groups differ from network ACLs?
- What is Terraform state?
- How do you prevent conflicting Terraform operations?
- How would you design a highly available application?
- How do RTO and RPO influence disaster recovery?
- When would you select a managed Kubernetes service?

Support:

- Flashcards.
- Topic practice.
- Random practice.
- Timed mock interviews.
- Coding practice.
- Scenario-based practice.
- Hidden-answer mode.
- Weak-area review.

Target one mock interview per month.

Allow mock interviews to be self-conducted, peer-conducted or externally conducted.

Record the method.

---

# SECTION 19 — TECHNICAL INTERVIEW READINESS

Create 15 readiness criteria:

1. Independent Linux troubleshooting.
2. Practical networking understanding.
3. Independent Bash and Python scripting.
4. Basic coding problem solving.
5. Independent Jenkins pipeline creation.
6. Independent GitHub Actions workflow creation.
7. Independent Dockerfile implementation.
8. Kubernetes deployment and troubleshooting.
9. Kubernetes architecture explanation.
10. Foundational AWS infrastructure provisioning.
11. Terraform implementation.
12. High availability and scalability explanation.
13. Hybrid and multi-cloud trade-off explanation.
14. Portfolio project demonstration.
15. Full technical mock interview without AI.

Target assessment: September 2027.

Default readiness gate:

- At least 12 of 15 validated criteria.
- Independent scripting criteria mandatory.
- Kubernetes troubleshooting criteria mandatory.
- At least one full technical mock interview.

Readiness is an advisory indicator, not a guarantee of interview success.

Display gaps and recommended practice.

---

# SECTION 20 — REVISION AND KNOWLEDGE RETENTION

Implement spaced repetition.

Default intervals:

- One day.
- Three days.
- Seven days.
- Fourteen days.
- Thirty days.

Allow interval customization.

Track:

- Recall attempts.
- Correct answers.
- Partial answers.
- Incorrect answers.
- Confidence.
- Repeated mistakes.
- Last revision.
- Next revision.

Prioritize:

- Previously failed topics.
- Frequently forgotten commands.
- Core technical fundamentals.
- Interview-critical concepts.
- Certification-specific weaknesses.

Create a technical mistake journal.

Fields:

- Mistake.
- Topic.
- Incorrect assumption.
- Correct explanation.
- Practical example.
- Prevention.
- Retest date.

A completed topic can have pending revision without losing its historical completion status.

---

# SECTION 21 — WORKPLACE ENGINEERING AND INNOVATION

Create a dedicated module for approved engineering improvements.

Suggested initiatives:

1. Jenkins failure categorization.
2. Read-only Kubernetes diagnostic reporting.
3. Certificate expiry reporting.
4. Service health reporting.
5. Automated troubleshooting runbooks.
6. Recurring incident analysis.
7. Pipeline reliability improvements.
8. Self-service diagnostic documentation.
9. Synthetic log classification proof of concept.
10. Operational knowledge base improvements.

Track:

- Problem statement.
- Existing manual effort.
- Root cause.
- Proposed solution.
- Expected impact.
- Required approvals.
- Approval status.
- Security considerations.
- Proof of concept.
- Implementation.
- Actual outcome.
- Evidence.
- Lessons learned.

Workflow:

Identified → Investigating → Proposed → Awaiting approval → Approved → Proof of concept → Implemented → Validated.

Also support rejected and deferred states.

Monthly hours saved =
(old duration − new duration in minutes) × monthly frequency / 60.

Separate estimated savings from verified savings.

Do not assume employer approval.

Do not execute commands against workplace systems.

Do not store proprietary source code, confidential logs, credentials or customer data.

## Proposed manager-facing technical goals

Goal 1:
Technical troubleshooting proficiency.
Weight: 25%.

Goal 2:
Operational automation.
Weight: 30%.

Goal 3:
Cloud-native engineering competence.
Weight: 25%.

Goal 4:
Knowledge sharing and technical documentation.
Weight: 20%.

Allow manager-approved targets and weights to be edited.

Provide a professional technical performance export.

---

# SECTION 22 — TECHNICAL KNOWLEDGE BASE

Support:

- Technical notes.
- Markdown articles.
- Command cheat sheets.
- Code snippets.
- Runbooks.
- Troubleshooting guides.
- Architecture decisions.
- Interview notes.
- Certification notes.
- Documentation links.
- Learning summaries.

Each article must support:

- Title.
- Technology.
- Tags.
- Related topics.
- Related labs.
- Related certifications.
- Markdown content.
- Created date.
- Updated date.
- Revision date.

Provide search and filtering.

Render Markdown safely.

Never execute stored commands or code.

---

# SECTION 23 — LEARNING RESOURCES

Seed official documentation links at the technology and topic level.

Preferred resources:

- Linux distribution documentation.
- Linux man pages.
- GNU Bash manual.
- Python official tutorial and documentation.
- Git documentation.
- Pro Git.
- Jenkins documentation.
- Groovy documentation.
- GitHub Actions documentation.
- Docker documentation.
- Kubernetes documentation.
- OpenShift documentation.
- Helm documentation.
- Kustomize documentation.
- AWS documentation.
- AWS Skill Builder.
- AWS Well-Architected Framework.
- HashiCorp Terraform documentation.
- HashiCorp Vault documentation.
- OpenTofu documentation.
- Ansible documentation.
- Prometheus documentation.
- Grafana documentation.
- Argo CD documentation.
- OpenGitOps principles.
- OpenTelemetry documentation.
- Google SRE books.

For each resource:

- Title.
- URL.
- Provider.
- Resource type.
- Free or paid status, if verified.
- Related topics.
- Estimated duration, if known.
- Last verification date.
- Notes.

Prefer official documentation over random tutorials.

Do not fabricate links.

Do not purchase courses.

Do not copy copyrighted examination questions or proprietary course content.

Create original practice questions and lab scenarios.

---

# SECTION 24 — DASHBOARD AND USER EXPERIENCE

Create a professional engineering-focused application.

Main navigation:

Overview

Planning:
- Annual Roadmap.
- Monthly Curriculum.
- Weekly Planner.

Learning:
- Curriculum Explorer.
- Skills Matrix.
- Learning Resources.
- Command Mastery.
- Coding Practice.
- Practical Labs.
- Troubleshooting Lab.
- Revision Center.

Engineering:
- Portfolio Project.
- Workplace Goals.
- Innovation Lab.
- Knowledge Base.

Validation:
- Certification Center.
- AI Independence.
- Interview Preparation.
- Competency Assessments.

Reporting:
- Analytics.
- Technical Reviews.
- Exports.

Settings.

## Executive dashboard

Display:

- Current month.
- Current learning objective.
- Core roadmap completion.
- Planned versus actual learning hours.
- Today's technical activities.
- Weekly capacity.
- Current learning mode.
- Practical labs completed.
- Scripts completed.
- Validated skills.
- AI independence.
- Interview readiness.
- CKA readiness.
- Optional certification workload.
- Portfolio progress.
- Revision backlog.
- Current blockers.
- Recommended next actions.

All metrics must derive from persistent records.

Do not display fictional achievements.

## Curriculum Explorer

Provide:

- Hierarchical tree.
- Technology filters.
- Priority filters.
- Month filters.
- Certification filters.
- Prerequisite visualization.
- Search.
- Topic detail pages.
- Progress indicators.
- Related labs.
- Related questions.
- Related commands.
- Related documentation.

## Certification coverage matrix

Display curriculum topics against certification objectives.

Support:

- Direct coverage.
- Supporting coverage.
- Partial coverage.
- Missing coverage.
- Verified mapping.
- Unverified mapping.

Allow users to identify shared learning opportunities across certifications.

## Design

- Responsive.
- Desktop-first engineering workspace.
- Mobile-friendly.
- Light mode.
- Dark mode.
- Accessible contrast.
- Collapsible sidebar.
- Searchable tables.
- Charts.
- Roadmap timeline.
- Skill heatmaps.
- Kanban views.
- Code syntax highlighting.
- Loading states.
- Error states.
- Empty states.

Avoid unnecessary animations and decorative controls.

Every visible action must work.

---

# SECTION 25 — LEARNING WORKFLOW

For every curriculum topic, implement the following learning lifecycle:

1. Learn.
2. Practice.
3. Implement.
4. Break.
5. Troubleshoot.
6. Explain.
7. Document.
8. Revise.

Not every topic requires all eight stages.

Allow stage applicability to be configured.

For example, a conceptual architecture topic may require explanation and design exercises rather than intentionally breaking a system.

Topic completion and mastery must be separate.

Completion:
Required learning activities completed.

Mastery:
Required competency assessment passed with appropriate evidence.

Support:

- Not started.
- Learning.
- Practicing.
- Implementing.
- Assessment pending.
- Validated.
- Revision due.
- Blocked.
- Deferred.

---

# SECTION 26 — RULE-BASED RECOMMENDATION ENGINE

Implement explainable recommendations without an AI API.

Examples:

- Recommend Linux revision if troubleshooting assessments repeatedly fail.
- Recommend networking practice before Kubernetes networking.
- Recommend Bash fundamentals before advanced automation.
- Recommend Python exercises if independent coding performance is low.
- Recommend deferring optional certifications when mandatory topics are behind.
- Recommend CKA postponement when practical readiness is insufficient.
- Recommend Terraform Associate after independent Terraform implementation.
- Recommend AWS SAA after foundational AWS practical competence.
- Recommend reducing workload when planned hours exceed capacity.
- Recommend revising frequently forgotten commands.
- Recommend independent reproduction after AI-assisted tasks.
- Recommend a workplace improvement proposal when recurring incidents are documented.
- Recommend reviewing a certification when its official blueprint changes.

Each recommendation must include:

- Reason.
- Supporting data.
- Suggested action.
- Priority.
- Estimated effort.
- Accept.
- Dismiss.
- Snooze.

Do not automatically modify user commitments.

---

# SECTION 27 — ANALYTICS AND METRICS

Implement:

- Core roadmap completion.
- Topic completion.
- Validated competency.
- Learning hours.
- Practical lab completion.
- Assessment pass rate.
- Independent script completion.
- AI independence.
- Independent reproduction rate.
- Interview readiness.
- Certification coverage.
- Certification readiness.
- Portfolio progress.
- Workplace engineering impact.
- Revision performance.
- Knowledge retention.
- Learning capacity utilization.
- Backlog trends.

## Core roadmap completion

Weighted completed mandatory milestones /
Total active mandatory milestone weight × 100.

Optional and stretch topics must not reduce mandatory roadmap completion.

## Learning adherence

Actual eligible learning minutes /
Planned eligible learning minutes × 100.

Display raw actual time separately.

## Certification coverage

Mapped completed curriculum objective weights /
Total verified certification objective weights × 100.

If official weights are unavailable, use explicitly labeled equal weighting.

If the official blueprint is unverified, label the metric provisional.

Coverage is not examination readiness.

## Portfolio progress

Weighted completed project milestones /
Total active project milestone weight × 100.

## Interview readiness

Validated criteria /
Total active criteria × 100.

## Assessment pass rate

Passed completed assessments /
All completed eligible assessments × 100.

Distinguish first-attempt performance from best-attempt performance.

Handle:

- Zero denominators.
- Missing data.
- Deferred goals.
- Changed targets.
- Duplicate evidence.
- Multiple linked objectives.
- Historical records.

A single learning activity may contribute to multiple competencies and certification objectives but must only contribute its actual duration once.

Document and test every calculation.

---

# SECTION 28 — TECHNICAL REVIEWS

## Weekly review

Capture:

- Planned learning.
- Actual learning.
- Completed topics.
- Practical exercises.
- Independent assessments.
- AI usage.
- Mistakes.
- Blockers.
- Next week's learning mode.
- Recommended next activities.

## Monthly review

Capture:

- Monthly target completion.
- Validated skills.
- Scripts completed.
- Lab performance.
- Interview performance.
- AI independence.
- Project progress.
- Certification readiness.
- Workplace engineering progress.
- Carry-forward activities.

## Quarterly review

Q1:
- Linux, networking and scripting foundations.
- Baseline versus current AI independence.
- Independent scripting demonstration.

Q2:
- Docker, CI/CD and Kubernetes implementation.
- Integrated application deployment.
- First approved workplace improvement target.

Q3:
- AWS and Terraform implementation.
- Architecture documentation.
- Technical interview readiness assessment.

Q4:
- CKA readiness or result.
- Portfolio consolidation.
- Observability and GitOps if capacity permits.
- Annual technical review.

Generate reviews using actual data.

Allow subjective reflections without mixing them into objective metrics.

---

# SECTION 29 — TECHNICAL LEARNING EXPENDITURE

Track technical expenses only:

- Courses.
- Certification examinations.
- Practice examinations.
- Cloud labs.
- Technical books.
- Learning subscriptions.
- Employer reimbursements.

Default monthly ceiling: ₹5,000.

Do not assume this amount must be spent.

Track:

- Planned expense.
- Actual expense.
- Currency.
- Category.
- Date.
- Related certification or technology.
- Reimbursement status.
- Net personal expenditure.

Warn about projected overspending.

Do not invent current examination fees.

Do not integrate banking or personal financial management.

---

# SECTION 30 — APPLICATION TECHNOLOGY STACK

Preferred architecture:

Frontend:
- Next.js App Router.
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- Recharts.
- React Hook Form.
- Zod.
- TanStack Query where appropriate.

Backend:
- Python.
- FastAPI.
- Pydantic.
- SQLAlchemy.
- Alembic.

Database:
- PostgreSQL.

Testing:
- Pytest.
- Vitest.
- Playwright.

Infrastructure:
- Docker.
- Docker Compose.
- GitHub Actions.

Use a modular monolith.

Avoid unnecessary microservices.

Avoid paid external services.

Use stable, compatible dependency versions.

Pin dependencies.

Inspect the existing repository before selecting or replacing architecture.

Document material architectural decisions.

---

# SECTION 31 — DATABASE DESIGN

Create a normalized relational schema.

Suggested entities:

- users
- user_settings
- planning_years
- learning_domains
- technologies
- curriculum_modules
- curriculum_topics
- topic_dependencies
- learning_objectives
- learning_activities
- topic_progress
- learning_resources
- learning_resource_mappings
- skills
- skill_assessments
- competency_evidence
- learning_sessions
- time_entries
- learning_modes
- capacity_plans
- calendar_events
- goals
- milestones
- tasks
- task_dependencies
- command_library
- command_attempts
- coding_exercises
- coding_attempts
- practical_labs
- lab_topic_mappings
- lab_attempts
- troubleshooting_scenarios
- troubleshooting_attempts
- certifications
- certification_versions
- certification_objectives
- certification_topic_mappings
- certification_lab_mappings
- certification_readiness_criteria
- certification_attempts
- certification_expenses
- certification_renewals
- projects
- project_milestones
- project_evidence
- workplace_goals
- engineering_improvements
- innovation_ideas
- ai_usage_records
- interview_questions
- interview_attempts
- mock_interviews
- interview_readiness_criteria
- revision_items
- revision_attempts
- mistake_journal
- knowledge_articles
- expenses
- reimbursements
- technical_reviews
- recommendations
- notifications
- audit_logs

Use relationship tables where appropriate.

Use stable curriculum identifiers.

Use UUIDs or another consistent identifier strategy.

Include ownership, timestamps, constraints and indexes.

Prevent duplicate curriculum and certification mappings.

Preserve historical user progress when curriculum content is updated.

Produce an entity relationship diagram.

---

# SECTION 32 — SEED DATA AND CURRICULUM IMPORT

This is a critical requirement.

Store the complete technical curriculum in version-controlled structured seed files.

Suggested structure:

data/
  curriculum/
    linux.json
    networking.json
    git.json
    bash.json
    python.json
    jenkins.json
    github-actions.json
    docker.json
    kubernetes.json
    openshift.json
    helm.json
    aws.json
    terraform.json
    ansible.json
    observability.json
    gitops.json
    devsecops.json
    sre.json
    system-design.json
    multi-cloud.json
    platform-engineering.json
    aiops.json
  certifications/
    cka.json
    ckad.json
    cks.json
    aws-clf.json
    aws-saa.json
    aws-cloudops.json
    aws-developer.json
    aws-devops.json
    terraform-associate.json
    vault-associate.json
    rhcsa.json
    rhce.json
    openshift.json
    github-actions.json
    github-foundations.json
    additional-certifications.json
  labs/
  interview-questions/
  commands/
  projects/
  roadmaps/
    2027.json

Define schemas for all seed file formats.

Validate seed files before import.

The seed mechanism must be idempotent.

Re-running seed operations must not overwrite user progress, notes, evidence or custom targets.

Support curriculum versioning.

Support user-created topics and resources.

Provide a seed validation report containing:

- Number of domains.
- Number of technologies.
- Number of modules.
- Number of topics.
- Number of learning objectives.
- Number of practical labs.
- Number of interview questions.
- Number of commands.
- Number of certifications.
- Number of certification objectives.
- Number of verified mappings.
- Number of provisional mappings.
- Unmapped objectives.
- Invalid references.
- Duplicate identifiers.
- Estimated active workload.
- Curriculum capacity conflicts.

Do not invent counts in documentation before actual seed generation.

---

# SECTION 33 — API DESIGN

Implement versioned REST APIs under /api/v1.

Support:

- Authentication.
- Curriculum browsing.
- Topic management.
- Roadmap management.
- Learning sessions.
- Time tracking.
- Skills.
- Assessments.
- Practical labs.
- Command practice.
- Coding practice.
- Certifications.
- Certification mappings.
- Certification coverage.
- Projects.
- AI independence.
- Interviews.
- Revision.
- Workplace goals.
- Innovation.
- Knowledge base.
- Expenses.
- Analytics.
- Recommendations.
- Reviews.
- Import and export.

Provide:

- Pagination.
- Search.
- Filtering.
- Sorting.
- Structured errors.
- Server-side validation.
- OpenAPI documentation.
- Authorization.

Do not expose data across user accounts.

---

# SECTION 34 — SECURITY AND PRIVACY

Implement:

- Secure account initialization.
- Password hashing using Argon2id or equivalent.
- Secure session management.
- HttpOnly cookies.
- CSRF protection where applicable.
- Login rate limiting.
- Authorization.
- Input validation.
- Safe Markdown rendering.
- XSS prevention.
- SQL injection prevention.
- Restricted CORS.
- Environment-based secrets.
- Secure logging.
- Appropriate security headers.

Do not:

- Hardcode credentials.
- Create publicly known default passwords.
- Store employer secrets.
- Send private data to external AI services.
- Execute arbitrary user-supplied commands.
- Expose a host terminal.
- Mount the Docker socket into the application.
- Give the application unnecessary host privileges.
- Provision cloud infrastructure automatically.
- Deploy publicly without approval.

Use local-first deployment.

---

# SECTION 35 — BACKUP AND DATA PORTABILITY

Provide:

- Persistent PostgreSQL storage.
- Docker volumes.
- Backup instructions.
- Restore instructions.
- Full JSON export.
- CSV exports.
- Curriculum export.
- Certification mapping export.
- Technical review export.
- Manager-facing technical performance export.

Support validated imports.

Provide import preview.

Detect duplicate records.

Use transactions for bulk imports.

Require confirmation before destructive actions.

Do not rely on browser localStorage as the primary database.

---

# SECTION 36 — DEPLOYMENT

Create:

- Frontend Dockerfile.
- Backend Dockerfile.
- Docker Compose configuration.
- PostgreSQL service.
- Persistent volumes.
- Health checks.
- .env.example.
- .gitignore.
- Database migration commands.
- Secure initial account setup.
- Seed commands.
- GitHub Actions CI workflow.

Provide a documented local startup process.

Preferred command:

docker compose up --build

CI must include:

- Frontend linting.
- Type checking.
- Frontend tests.
- Backend linting.
- Backend tests.
- Database migration validation.
- Seed data validation.
- Application build.
- Docker image build.

Optional future deployment artifacts:

- Kubernetes manifests.
- Helm chart.
- Terraform infrastructure.
- AWS deployment documentation.

Do not provision paid resources without approval.

---

# SECTION 37 — TESTING REQUIREMENTS

Create automated tests covering:

- Authentication.
- Authorization.
- User data isolation.
- Curriculum hierarchy.
- Topic prerequisites.
- Curriculum import.
- Seed idempotency.
- Stable identifiers.
- Certification versioning.
- Certification objective mapping.
- Missing objective detection.
- Shared learning evidence.
- Duplicate time prevention.
- Roadmap progress.
- Optional certification separation.
- Learning capacity.
- Workload modes.
- Protected rest days.
- Practical assessments.
- Skill validation.
- AI independence.
- Interview readiness.
- Revision scheduling.
- Project progress.
- Workplace approval tracking.
- Expense calculations.
- Export and import.
- Backup and restore procedures.
- Dashboard consistency.

End-to-end acceptance scenario:

1. Create a secure user account.
2. Open the 2027 roadmap.
3. Select a Linux topic.
4. Complete a learning session.
5. Record a practical assessment.
6. Attach evidence.
7. Update validated skill proficiency.
8. Record AI usage.
9. Observe updated analytics.
10. Observe related certification coverage.
11. Schedule revision.
12. Export the progress report.
13. Restart the application.
14. Verify data persistence.

Do not claim tests passed unless executed successfully.

---

# SECTION 38 — IMPLEMENTATION PHASES

Implement incrementally.

## Phase 0 — Product and architecture

- Inspect repository.
- Define architecture.
- Create database design.
- Define curriculum schema.
- Define certification mapping schema.
- Identify security risks.
- Create implementation plan.
- Record assumptions.

## Phase 1 — Core platform and curriculum

- Authentication.
- Database.
- Application shell.
- Navigation.
- Curriculum Explorer.
- Structured seed files.
- Annual roadmap.
- Seed validation.
- Docker Compose.

## Phase 2 — Learning management

- Weekly planner.
- Time tracking.
- Learning lifecycle.
- Skills matrix.
- Practical labs.
- Assessment evidence.
- Capacity planning.

## Phase 3 — Engineering practice

- Command Mastery.
- Coding practice.
- Troubleshooting lab.
- Revision center.
- Mistake journal.
- Knowledge base.

## Phase 4 — Certification Center

- Certification catalog.
- Official objective verification.
- Certification mapping.
- Coverage matrix.
- Readiness criteria.
- Optional workload planning.
- Examination history.

## Phase 5 — Technical advancement

- Portfolio project.
- AI independence.
- Interview preparation.
- Workplace engineering goals.
- Innovation lab.

## Phase 6 — Analytics

- Dashboard.
- Technical reviews.
- Recommendation engine.
- Exports.
- Technical expenses.
- Notifications.

## Phase 7 — Hardening and release

- Security review.
- Automated tests.
- Accessibility.
- Responsive layout validation.
- Backup and restore validation.
- CI/CD.
- Documentation.
- Release acceptance.

Each phase must leave a working application.

Do not create empty routes merely to claim implementation completeness.

Unimplemented modules must be explicitly identified.

---

# SECTION 39 — REPOSITORY DOCUMENTATION

Create:

README.md

AGENTS.md

docs/PRODUCT_REQUIREMENTS.md

docs/ARCHITECTURE.md

docs/DATABASE_SCHEMA.md

docs/CURRICULUM_SCHEMA.md

docs/CURRICULUM_COVERAGE.md

docs/CERTIFICATION_MAPPING.md

docs/CERTIFICATION_VERIFICATION.md

docs/LEARNING_METHODOLOGY.md

docs/LAB_GUIDE.md

docs/METRIC_DEFINITIONS.md

docs/API.md

docs/SECURITY.md

docs/DEPLOYMENT.md

docs/TESTING.md

docs/IMPLEMENTATION_PLAN.md

docs/DECISIONS.md

docs/PROGRESS.md

docs/USER_GUIDE.md

docs/learning/

AGENTS.md must define:

- Architecture conventions.
- Coding conventions.
- Testing requirements.
- Security constraints.
- Curriculum identifiers.
- Seed update rules.
- Certification verification requirements.
- Data preservation requirements.
- Instructions for future coding sessions.

PROGRESS.md must record:

- Completed phases.
- Implemented features.
- Actual seed counts.
- Verified certification coverage.
- Pending certification verification.
- Test results.
- Known issues.
- Remaining work.
- Blockers.
- Next recommended phase.

---

# SECTION 40 — ENGINEERING LEARNING MODE

The user wants to reduce AI dependency.

After implementing a significant feature:

- Explain how it works.
- Identify important files.
- Explain request flow.
- Explain database interactions.
- Explain relevant engineering concepts.
- Identify common failures.
- Provide troubleshooting commands.
- Provide three independent practical exercises.
- Provide five technical interview questions.
- Create a short document under docs/learning/.

Do not immediately reveal practical exercise answers.

Do not unnecessarily complicate the application for educational purposes.

The user should be able to understand, operate and troubleshoot the application independently.

---

# SECTION 41 — DEVELOPMENT CONSTRAINTS

Throughout implementation:

- Inspect existing files before modification.
- Preserve unrelated work.
- Use reusable components.
- Keep domain logic testable.
- Avoid premature optimization.
- Avoid unnecessary abstractions.
- Avoid fake functionality.
- Avoid fabricated official certification details.
- Avoid fictional progress.
- Avoid duplicate learning records.
- Avoid unnecessary dependencies.
- Avoid paid services.
- Avoid unauthorized infrastructure changes.
- Avoid destructive operations without approval.
- Explain material technical decisions.
- Record known limitations.
- Ask clarification only when a material unresolved decision affects security, cost, architecture or required functionality.

Use reasonable documented defaults for reversible decisions.

---

# SECTION 42 — DEFINITION OF DONE

The application is complete when:

- Secure authentication works.
- The full technical curriculum is available as structured data.
- Individual topics and subtopics are trackable.
- The 2027 active roadmap respects learning capacity.
- Curriculum prerequisites are functional.
- Learning sessions persist.
- Practical assessments persist.
- Skills are evidence-validated.
- Command practice works.
- Coding practice works.
- Troubleshooting practice works.
- Revision scheduling works.
- At least 40 substantive practical assessment scenarios are available.
- At least 155 substantive interview questions are available.
- The portfolio project is fully seeded.
- The certification catalog is available.
- Official certification objectives are mapped where verified.
- Unverified objectives are explicitly identified.
- Certification coverage is inspectable.
- Optional certification workloads are separate.
- AI independence metrics are accurate.
- Technical interview readiness is measurable.
- Workplace engineering improvements are trackable.
- Technical analytics use actual data.
- Reviews and exports work.
- Backup and restore are documented.
- Automated tests cover critical functionality.
- The application runs locally using Docker Compose.

The application must remain usable throughout the year without code changes for ordinary learning plan updates.

---

# SECTION 43 — INITIAL EXECUTION INSTRUCTION

Begin by inspecting the current working directory.

If the repository is empty, initialize the project.

Treat this complete specification as the product requirements.

First:

1. Create PRODUCT_REQUIREMENTS.md from this specification.
2. Create AGENTS.md.
3. Create the implementation plan.
4. Define the application architecture.
5. Define the database schema.
6. Define the structured curriculum schema.
7. Define the certification objective mapping schema.
8. Generate the initial structured curriculum seed files.
9. Validate the curriculum identifiers and relationships.
10. Identify any official certification information requiring verification.
11. Implement Phase 1 as a working application.
12. Execute available tests.
13. Verify local startup where the environment permits.
14. Update PROGRESS.md.

Then proceed through subsequent phases in controlled increments as execution capacity permits.

Do not stop at pseudocode or architecture recommendations.

Do not attempt to hide incomplete work.

If execution limits prevent completing all phases, preserve the working application and record the exact continuation point.

After each phase, report:

- Features implemented.
- Files created or modified.
- Database migrations.
- Actual seed data counts.
- Certification verification status.
- Commands executed.
- Actual test results.
- Known limitations.
- Remaining work.
- Instructions to run and verify.

The ultimate objective is to deliver a reliable, personalized technical development platform that transforms my DevOps knowledge into independent engineering competence.