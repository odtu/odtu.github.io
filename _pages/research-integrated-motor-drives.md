---
title: "Powerlab - Integrated motor drives"
layout: topic
excerpt: "A motor and its drive built together as one modular machine, with fast GaN transistors."
sitemap: false
permalink: /research/integrated-motor-drives/
share: integrated-motor-drives
# area: the main research area (_pages/area-*.md). order: place in the list of its topics.
area: power-electronics
order: 2
heading: "Integrated motor drives"
lead: "A motor and its drive built together as one modular machine, with fast GaN transistors."
facts:
- name: "Motor"
  value: "8 kW, 600 rpm"
- name: "Drive modules"
  value: "4 x 2 kW, GaN"
- name: "Drive efficiency"
  value: "up to 98.7 %"
- name: "Drive power density"
  value: "2.8 kW/L"
figures:
- image: techpic/immd2.png
  text: "Parts of the integrated modular motor drive."
- image: techpic/immd1.png
  text: "The prototype, with the drive modules on the end of the motor."
- image: techpic/immd3.png
  text: "One drive module."
- image: home/gan-board.webp
  text: "GaN power board and its control board."
# Names as in _data/professors.yml, team_members.yml or alumni.yml. Alumni are listed by name only.
people:
- Ozan Keysan
- Kaan Demirkoparan
- Metin Özdemir
- Ekrem Turan Fırat
- Furkan Karakaya
- Mesut Uğur
- Hüseyin Yürük
- Özgür Gülsuna
- Öztürk Şahin Alemdar
- Furkan Tokgöz
- Hakan Saraç
# DOIs of the papers to list; the details come from _data/publications.yml
papers:
- 10.1109/tie.2024.3390736
- 10.1049/elp2.12136
- 10.3390/en14102867
- 10.1109/jestpe.2021.3052611
- 10.1109/tie.2020.2996132
- 10.1109/ecce.2019.8913081
- 10.1049/joe.2018.8258
- 10.1109/cpe.2019.8862414
- 10.1109/icelmach.2018.8506862
- 10.1109/epepemc.2018.8521918
- 10.1109/isie.2017.8001258
---

A motor and its drive are usually two separate boxes joined by cables. We put them together. The result is smaller, and because it is made of modules it can keep working when one of them fails. This matters in aircraft, vehicles and industry.

## The prototype

We designed, built and tested a permanent magnet motor for direct drive, with four drive modules mounted on it. A control board with a dual-core microcontroller, also built into the motor, runs all four.

At its rated 2 kW, with 40 kHz switching and a 300 V DC bus, a drive module reached 98.7 % efficiency. The motor reached 96 %.

## What we learned

The modules can be connected in series or in parallel on the DC bus. Shifting the switching moments of the modules against each other lowers the voltage ripple, so the capacitors can be smaller.

Fast GaN transistors also need new ways of protection. Part of our work is on detecting a short circuit from the layout of the board itself.

This project was supported by TÜBİTAK (3501).
