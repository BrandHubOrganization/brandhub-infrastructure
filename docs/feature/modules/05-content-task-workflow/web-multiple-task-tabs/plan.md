# Implementation plan
Extend the shared Workspace shell and active task tracking. Store only navigation metadata scoped by account and Workspace. Reuse the existing route blocker for ordinary navigation. Save and drain drafts before task tab switches and active closures, with explicit discard after a failed save.
