export const STARTER_TEMPLATES = {
  cpp: `#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Read from stdin and write your answer to stdout

    return 0;
}
`,
  java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));

        // Keep the public class named Main.
        // Read from stdin and write your answer to stdout.
    }
}
`,
  python: `import sys


def solve() -> None:
    data = sys.stdin.read()
    # Parse input from data and print your answer to stdout


if __name__ == "__main__":
    solve()
`,
  javascript: `'use strict';

const fs = require('fs');

function solve() {
  const input = fs.readFileSync(0, 'utf8');
  // Parse input and write your answer to stdout with console.log
}

solve();
`,
}

const DRAFT_PREFIX = 'crucible_draft:'

export function getDraftKey(slug, language) {
  return `${DRAFT_PREFIX}${slug}:${language}`
}

export function getSavedDraft(slug, language) {
  if (!slug || !language) return null
  try {
    return localStorage.getItem(getDraftKey(slug, language))
  } catch {
    return null
  }
}

export function saveDraft(slug, language, code) {
  if (!slug || !language) return
  try {
    localStorage.setItem(getDraftKey(slug, language), code)
  } catch {
    // Ignore storage quota or privacy errors
  }
}

export function clearDraft(slug, language) {
  if (!slug || !language) return
  try {
    localStorage.removeItem(getDraftKey(slug, language))
  } catch {
    // Ignore storage errors
  }
}
