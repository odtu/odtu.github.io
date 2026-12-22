---
title: "Powerlab - Contactless power"
layout: topic
excerpt: "Sending power across an air gap, to parts that turn or move."
sitemap: false
permalink: /research/contactless-power/
share: contactless-power
# area: the main research area (_pages/area-*.md). order: place in the list of its topics.
area: power-electronics
order: 3
heading: "Contactless power"
lead: "Sending power across an air gap, to parts that turn or move."
facts:
- name: "Power target"
  value: "1 kW"
- name: "Speed range"
  value: "0 to 3000 rpm"
- name: "Efficiency target"
  value: "above 90 %"
- name: "Transistors"
  value: "Silicon carbide"
# Names as in _data/professors.yml, team_members.yml or alumni.yml. Alumni are listed by name only.
people:
- Ozan Keysan
- Ogün Altun
- Enes Ayaz
- Hakan Polat
- Özgür Gülsuna
- Furkan Karakaya
# DOIs of the papers to list; the details come from _data/publications.yml
papers:
- 10.1109/tpel.2024.3474040
- 10.1109/tpel.2023.3300531
- 10.1109/tie.2022.3213908
- 10.1109/jestpe.2022.3208423
- 10.1109/wpw54272.2022.9853857
- 10.1109/wpw54272.2022.9854014
- 10.1109/jestie.2022.3182592
- 10.1109/jestpe.2021.3074888
---

Many machines need power on a part that turns: the blades of a wind turbine, a radar, or the rotor of a synchronous machine. Slip rings and brushes do this by touching, so they wear out. We send the power through a magnetic field instead.

## A modular slip ring

The figures above are the design targets of our contactless slip ring project. It uses several transmitters and receivers in place of one pair. If one of them fails, only that module is replaced and the rest can keep working. A series-series resonant converter lets the transistors switch at zero voltage or current, which keeps losses low.

## Power for a motor's rotor

We also use the same drive for two jobs at once: it runs the motor and sends power to the rotor winding without contact. This removes the brushes without adding a second converter.

This project was supported by TÜBİTAK (1001).
