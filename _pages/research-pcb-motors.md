---
title: "Powerlab - PCB motors"
layout: topic
excerpt: "Axial-flux motors whose windings are copper tracks on a printed circuit board."
sitemap: false
permalink: /research/pcb-motors/
share: pcb-motors
# area: the main research area (_pages/area-*.md). order: place in the list of its topics.
area: electrical-machines
order: 1
heading: "PCB motors"
lead: "Axial-flux motors whose windings are copper tracks on a printed circuit board."
figures:
- image: techpic/pcb1.jpg
  text: "Stator board. The copper tracks are the windings."
- image: techpic/pcb3.png
  text: "Parts of the motor: two rotors with magnets around one PCB stator."
- image: techpic/pcb2.jpg
  text: "Motor model in its test stand."
# Names as in _data/professors.yml, team_members.yml or alumni.yml. Alumni are listed by name only.
people:
- Ozan Keysan
- Işık Emir Altunkol
- Elif Topaloğlu
- İsmail Macit
- Göktuğ Tonay
- Kaan Demirkoparan
- Metin Özdemir
- Ekrem Turan Fırat
- Yiğit Emre Demiral
- Özgür Gülsuna
- Furkan Tokgöz
- Gökhan Çakal
- Furkan Karakaya
# DOIs of the papers to list; the details come from _data/publications.yml
papers:
- 10.1109/ecceeurope67962.2026.11738294
- 10.1109/icem68283.2026.11757632
- 10.1109/icem68283.2026.11757591
- 10.1109/tie.2024.3390736
- 10.1109/tec.2022.3213896
- 10.1049/icp.2022.1088
- 10.1049/iet-epa.2020.0622
- 10.1109/icem49940.2020.9271058
---

Axial-flux motors are short and give a lot of torque for their size, but their slotless stators are hard to mass produce. In a PCB motor the windings are made the way any circuit board is made, so they are accurate, cheap to repeat and easy to join with the electronics that drive them.

## Why put the windings on a board?

- Short axial length
- Easy to manufacture
- Low torque ripple
- High torque density
- Low inductance, so the motor reacts quickly
- Thin copper tracks, which keep eddy current losses small

## How we work

We calculate the motor from Maxwell's equations, search for the best dimensions with a genetic algorithm and check the result with finite element analysis. Then we build a prototype and test it under different loads.

Our recent work looks at drives with GaN transistors built together with the motor, at cooling and mechanical design, at what happens when the rotor is not perfectly centred, and at uses such as pumps and steering for farm vehicles.
