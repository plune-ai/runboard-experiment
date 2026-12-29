---
id: ffa51cc1-757f-4202-a1ca-b8dec31db1be
title: "Two workspaces do not share cases or runs"
---
## Steps
1. Open a new empty workspace as Anna, add the case "Login", select it and start the run "Mine"
2. Open a second workspace with another new name and check that Cases reads "No cases" and Runs reads "No runs"
3. In the second workspace add the case "Login" and check that it is accepted, then add "Pay"
4. Open the first workspace again and open Cases

## Expected Result
- The first workspace holds only "Login"
