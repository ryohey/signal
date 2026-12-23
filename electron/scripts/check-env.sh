#!/bin/bash
# Fails when any of the named environment variables is empty.
status=0
for name in "$@"; do
  if [ -z "${!name}" ]; then
    echo "::error::$name is not set in the store-release environment"
    status=1
  fi
done
exit $status
