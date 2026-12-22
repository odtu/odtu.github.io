---
title: "Powerlab - Fault-tolerant machines"
layout: topic
excerpt: "Machines that keep running after a fault, and drives that notice the fault early."
sitemap: false
permalink: /research/fault-tolerant-machines/
share: fault-tolerant-machines
# area: the main research area (_pages/area-*.md). order: place in the list of its topics.
area: electrical-machines
order: 2
heading: "Fault-tolerant machines"
lead: "Machines that keep running after a fault, and drives that notice the fault early."
figures:
- image: techpic/fivephase1.png
  text: "One quarter of the five-phase axial-flux machine model."
# Names as in _data/professors.yml, team_members.yml or alumni.yml. Alumni are listed by name only.
people:
- Ozan Keysan
- İlker Şahin
- Murat Göl
- Aykut Demirel
- Göksenin Hande Bayazıt
- Mesut Uğur
# DOIs of the papers to list; the details come from _data/publications.yml
papers:
- 10.55730/1300-0632.4163
- 10.1016/j.measurement.2024.114684
- 10.1016/j.compeleceng.2023.108894
- 10.1109/tec.2023.3274052
- 10.1049/icp.2022.1084
- 10.1109/tec.2020.3048071
- 10.1109/icem49940.2020.9270853
- 10.1109/peds44367.2019.8998851
---

In aircraft, vehicles and power plants a motor must not simply stop when something breaks. We work on both sides of this problem: machines that can carry on, and methods that find a fault before it grows.

## More than three phases

When one phase of an ordinary three-phase machine is lost, the currents become unbalanced and the torque shakes. A machine with five phases can still produce a smooth, balanced torque with the phases that are left, if the currents are adjusted.

Our five-phase axial-flux design has an air-cored stator with coils of solid aluminium sheet instead of stranded wire. This makes short circuits between turns much less likely and simplifies production.

## Finding faults early

A short circuit between a few turns of a winding is small at first and hard to see. We look for its traces in signals the drive already has, with model predictive control and with neural networks, so no extra sensor is needed. We also work on detecting when the rotor of a large hydro generator is off centre.
