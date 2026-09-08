export const toolSchemas = [
  {
    name: 'get_test_case',
    description: 'Get detailed information about a specific test case',
    inputSchema: {
      type: 'object',
      properties: {
        test_case_key: {
          type: 'string',
          description: 'Test case key (e.g., PROJ-T123)',
        },
      },
      required: ['test_case_key'],
    },
  },
  {
    name: 'create_test_case',
    description: 'Create a new test case with STEP_BY_STEP, PLAIN_TEXT, or BDD content. To match your project\'s structure, use the zephyr://testcase/EXISTING-KEY resource to fetch a real test case and use its structure as a template, especially for custom_fields.',
    inputSchema: {
      type: 'object',
      properties: {
        project_key: {
          type: 'string',
          description: 'Project key (required)',
        },
        name: {
          type: 'string',
          description: 'Test case name (required)',
        },
        test_script: {
          type: 'object',
          description: 'Test script object containing type and content',
          properties: {
            type: {
              type: 'string',
              description: 'Type of test script',
              enum: ['STEP_BY_STEP', 'PLAIN_TEXT', 'BDD'],
            },
            steps: {
              type: 'array',
              description: 'Test steps for STEP_BY_STEP type',
              items: {
                type: 'object',
                properties: {
                  description: { 
                    type: 'string',
                    description: 'Step description'
                  },
                  testData: { 
                    type: 'string',
                    description: 'Test data for the step (optional)'
                  },
                  expectedResult: { 
                    type: 'string',
                    description: 'Expected result for the step (optional)'
                  },
                  testCaseKey: { 
                    type: 'string',
                    description: 'Test case key reference for calling other tests (optional)'
                  }
                }
              }
            },
            text: {
              type: 'string',
              description: 'Text content for PLAIN_TEXT or BDD types. For BDD, use Gherkin syntax with Given/When/Then steps.',
            }
          },
          required: ['type']
        },
        folder: {
          type: 'string',
          description: 'Folder path (optional, e.g., "/Orbiter/Cargo Bay")',
        },
        status: {
          type: 'string',
          description: 'Test case status (optional, default: "Draft"). Value must match a status name configured in your Zephyr project (e.g. "Draft", "Approved", "Deprecated"). Note: always overridden to "Draft" on creation.',
          default: 'Draft',
        },
        priority: {
          type: 'string',
          description: 'Test case priority (optional). Value must match a priority name configured in your Zephyr project (e.g. "High", "Normal", "Low", "Critical"). Use zephyr://testcase/EXISTING-KEY to check your project\'s valid values.',
        },
        precondition: {
          type: 'string',
          description: 'Test precondition (optional)',
        },
        objective: {
          type: 'string',
          description: 'Test objective (optional)',
        },
        component_id: {
          type: 'integer',
          description: 'Jira component ID (optional, Cloud only — use the numeric component ID, not the name)',
        },
        owner_id: {
          type: 'string',
          description: 'Test case owner Jira Account ID (optional, Cloud only — e.g. "5b10a2844c20165700ede21g")',
        },
        estimated_time: {
          type: 'number',
          description: 'Estimated time in milliseconds (optional)',
        },
        labels: {
          type: 'array',
          description: 'Array of labels (optional)',
          items: { type: 'string' }
        },
        issue_links: {
          type: 'array',
          description: 'Array of Jira issue keys to link to this test case (e.g. ["PROJ-123", "PROJ-456"]). On Cloud, each key is resolved to a numeric Jira issue ID via the Jira REST API, then linked via POST /testcases/{key}/links/issues — failures are reported as warnings but do not fail the tool call. On Data Center, sent directly in the create payload.',
          items: { type: 'string' }
        },
        custom_fields: {
          type: 'object',
          description: 'Custom fields object (optional). Use the zephyr://testcase/EXISTING-KEY resource to fetch a real test case and copy its customFields structure. Common examples: {"Type": "Functional", "Priority": "P2", "Regression": false, "Execution Type": "Manual - To Be Automated", "Risk Control": false}',
          additionalProperties: true
        },
        parameters: {
          type: 'object',
          description: 'Test parameters for data-driven testing (optional)',
          properties: {
            variables: {
              type: 'array',
              description: 'Array of parameter variables',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  type: { 
                    type: 'string',
                    enum: ['FREE_TEXT', 'DATA_SET']
                  },
                  dataSet: { type: 'string' }
                },
                required: ['name', 'type']
              }
            },
            entries: {
              type: 'array',
              description: 'Array of parameter value entries',
              items: {
                type: 'object',
                additionalProperties: true
              }
            }
          }
        }
      },
      required: ['project_key', 'name'],
    },
  },
  {
    name: 'update_test_case_bdd',
    description: 'Update an existing test case with BDD content. Optionally update the test case name. Unspecified fields are preserved.',
    inputSchema: {
      type: 'object',
      properties: {
        test_case_key: {
          type: 'string',
          description: 'Test case key to update',
        },
        name: {
          type: 'string',
          description: 'New test case name (optional)',
        },
        bdd_content: {
          type: 'string',
          description: 'BDD content in markdown format (will be converted to Gherkin when possible)',
        },
      },
      required: ['test_case_key', 'bdd_content'],
    },
  },
  {
    name: 'create_folder',
    description: 'Create a new folder in Zephyr Scale. On Cloud: provide a path like "/Parent/Child" — the server resolves parent segments and creates the leaf folder. On Data Center: the full path is sent directly.',
    inputSchema: {
      type: 'object',
      properties: {
        project_key: {
          type: 'string',
          description: 'Project key (required)',
        },
        name: {
          type: 'string',
          description: 'Full folder path including parent folders (required). Examples: "/MyFolder" for root folder, "/Parent/Child" for nested folder. On Cloud, individual segment names must not contain "/" or "\\".',
        },
        folder_type: {
          type: 'string',
          description: 'Type of folder',
          enum: ['TEST_CASE', 'TEST_PLAN', 'TEST_CYCLE'],
          default: 'TEST_CASE',
        },
      },
      required: ['project_key', 'name'],
    },
  },
  {
    name: 'get_folders',
    description: 'Get folders from Zephyr Scale. All parameters are optional. If folder_path is provided, returns the full subtree (the folder and all its descendants at every depth) under that path. Otherwise returns all folders matching the filters.',
    inputSchema: {
      type: 'object',
      properties: {
        project_key: {
          type: 'string',
          description: 'Jira project key filter (e.g., "PROJ"). Optional.',
        },
        folder_type: {
          type: 'string',
          description: 'Folder type filter (optional)',
          enum: ['TEST_CASE', 'TEST_PLAN', 'TEST_CYCLE'],
        },
        folder_path: {
          type: 'string',
          description: 'Folder path to filter by (e.g., "/CRM on Wechat"). Returns the matching folder and all folders nested beneath it at any depth. Requires project_key and folder_type to resolve the path.',
        },
        max_results: {
          type: 'number',
          description: 'Maximum total number of folders to return (optional). Defaults to all folders.',
        },
      },
    },
  },
  {
    name: 'get_test_run_cases',
    description: 'Get test case keys from a test run',
    inputSchema: {
      type: 'object',
      properties: {
        test_run_key: {
          type: 'string',
          description: 'Test run key (e.g., PROJ-R123)',
        },
      },
      required: ['test_run_key'],
    },
  },
  {
    name: 'delete_test_case',
    description: 'Delete a specific test case (Data Center only — not supported on Cloud v2)',
    inputSchema: {
      type: 'object',
      properties: {
        test_case_key: {
          type: 'string',
          description: 'Test case key to delete (e.g., PROJ-T123)',
        },
      },
      required: ['test_case_key'],
    },
  },
  {
    name: 'create_test_run',
    description: 'Create a new test run',
    inputSchema: {
      type: 'object',
      properties: {
        project_key: {
          type: 'string',
          description: 'Project key (required)',
        },
        name: {
          type: 'string',
          description: 'Test run name (required)',
        },
        test_case_keys: {
          type: 'array',
          description: 'Array of test case keys to include in the test run',
          items: { type: 'string' }
        },
        test_plan_key: {
          type: 'string',
          description: 'Test plan key to link this test run to (optional)',
        },
        folder: {
          type: 'string',
          description: 'Folder path (optional)',
        },
        planned_start_date: {
          type: 'string',
          description: 'Planned start date in ISO format (optional)',
        },
        planned_end_date: {
          type: 'string',
          description: 'Planned end date in ISO format (optional)',
        },
        description: {
          type: 'string',
          description: 'Test run description (optional)',
        },
        owner: {
          type: 'string',
          description: 'Test run owner (optional)',
        },
        environment: {
          type: 'string',
          description: 'Test environment name (optional). On Cloud, applied to each test execution (environmentName). On Data Center, set at cycle level.',
        },
        issue_key: {
          type: 'string',
          description: 'Single Jira issue key to link to the test cycle (e.g. "PROJ-123"). On Cloud, resolved to a numeric ID via Jira REST API — requires JIRA_USERNAME + JIRA_API_TOKEN env vars.',
        },
        issue_links: {
          type: 'array',
          description: 'Array of Jira issue keys to link to the test cycle (e.g. ["PROJ-123", "PROJ-456"]). On Cloud, each key is resolved to a numeric ID via Jira REST API — requires JIRA_USERNAME + JIRA_API_TOKEN env vars. Failures are reported as warnings and do not fail the tool call.',
          items: { type: 'string' },
        },
        jira_project_version: {
          type: 'integer',
          description: 'Jira project version/release ID to link this test cycle to (optional, Cloud only — use the numeric version ID).',
        },
        custom_fields: {
          type: 'object',
          description: 'Custom fields object (optional)',
        },
      },
      required: ['project_key', 'name'],
    },
  },
  {
    name: 'get_test_run',
    description: 'Get detailed information about a specific test run',
    inputSchema: {
      type: 'object',
      properties: {
        test_run_key: {
          type: 'string',
          description: 'Test run key (e.g., PROJ-R123)',
        },
      },
      required: ['test_run_key'],
    },
  },
  {
    name: 'get_test_execution',
    description: 'Get detailed information about a specific test execution by ID or key. On Cloud, provide the execution ID or key (e.g., PROJ-E123) directly. On Data Center, also provide test_run_keys to search within.',
    inputSchema: {
      type: 'object',
      properties: {
        execution_id: {
          type: 'string',
          description: 'Test execution ID or key (e.g., 5805255 or PROJ-E123)',
        },
        test_run_keys: {
          type: 'array',
          description: 'Array of test run keys to search in (required for Data Center, optional for Cloud — e.g., ["PROJ-R152", "PROJ-R161"])',
          items: { type: 'string' },
          minItems: 1
        },
      },
      required: ['execution_id'],
    },
  },
  {
    name: 'search_test_cases_by_folder',
    description: 'Search for test cases in a specific folder',
    inputSchema: {
      type: 'object',
      properties: {
        project_key: {
          type: 'string',
          description: 'Project key (e.g., PROJ)',
        },
        folder_path: {
          type: 'string',
          description: 'Folder path to search in (e.g., /ProjectName/SubFolder)',
        },
        max_results: {
          type: 'number',
          description: 'Maximum number of results to return (optional, default 100)',
          default: 100,
        },
      },
      required: ['project_key', 'folder_path'],
    },
  },
  {
    name: 'search_test_runs',
    description: 'Search for test runs using a query. Supports filtering by projectKey and/or folder path. On Cloud, only returns cycles in the exact folder (not sub-folders). Use folder_id for direct numeric ID lookup (skips path resolution).',
    inputSchema: {
      type: 'object',
      properties: {
        project_key: {
          type: 'string',
          description: 'Project key to filter by (e.g., "PROJ"). Can be a single key or omitted if using folder only.',
        },
        folder: {
          type: 'string',
          description: 'Folder path to filter test runs by (e.g., "/MyFolder/SubFolder"). Resolved to a numeric folderId on Cloud.',
        },
        folder_id: {
          type: 'number',
          description: 'Numeric folder ID to filter test runs by (optional). If provided, takes precedence over folder path and skips path resolution. Use this when you already know the folder ID.',
        },
        max_results: {
          type: 'number',
          description: 'Maximum number of results to return (optional, default 200)',
          default: 200,
        },
        fields: {
          type: 'string',
          description: 'Comma-separated list of fields to include in the response (optional, e.g., "key,name,status,folder"). If not set, all fields are returned.',
        },
      },
    },
  },
  {
    name: 'list_executions_by_cycle',
    description: 'List all test executions for a specific test cycle. Returns execution status, executedBy, actualEndDate for each test case in the cycle. Cloud only.',
    inputSchema: {
      type: 'object',
      properties: {
        test_cycle_key: {
          type: 'string',
          description: 'Test cycle key (e.g., DDCN-R371)',
        },
        project_key: {
          type: 'string',
          description: 'Project key (required for Cloud)',
        },
        max_results: {
          type: 'number',
          description: 'Maximum number of results to return (optional, default 100)',
          default: 100,
        },
      },
      required: ['test_cycle_key', 'project_key'],
    },
  },
  {
    name: 'update_test_run',
    description: 'Update an existing test cycle — set owner, name, description, dates, or status. Unspecified fields are preserved. Cloud only.',
    inputSchema: {
      type: 'object',
      properties: {
        test_run_key: {
          type: 'string',
          description: 'Test cycle key to update (e.g., PROJ-R123)',
        },
        owner: {
          type: 'string',
          description: 'Jira Account ID of the new owner (e.g., "6269ee89494f17007056d8f0")',
        },
        name: {
          type: 'string',
          description: 'New name for the test cycle (optional)',
        },
        description: {
          type: 'string',
          description: 'New description (optional)',
        },
        planned_start_date: {
          type: 'string',
          description: 'Planned start date in ISO format (optional)',
        },
        planned_end_date: {
          type: 'string',
          description: 'Planned end date in ISO format (optional)',
        },
        status_id: {
          type: 'number',
          description: 'Numeric status ID to set (optional)',
        },
      },
      required: ['test_run_key'],
    },
  },
  {
    name: 'update_test_execution',
    description: 'Update a test case execution within a test cycle: its overall status, its per-step results (see "steps" — for a BDD script the whole scenario is one step), and/or attach bug(s) as Jira issue links (execution-level; Zephyr has no step-level issue links). Identify the execution either by execution_id directly, or by test_cycle_key + test_case_key (the latest execution is used). Cloud only.',
    inputSchema: {
      type: 'object',
      properties: {
        execution_id: {
          type: 'string',
          description: 'Test execution key or ID (e.g. "PROJ-E123" or 5805255). Takes precedence over test_cycle_key/test_case_key.',
        },
        test_cycle_key: {
          type: 'string',
          description: 'Test cycle key (e.g. "PROJ-R123"). Used together with test_case_key to locate the execution when execution_id is not given.',
        },
        test_case_key: {
          type: 'string',
          description: 'Test case key (e.g. "PROJ-T456"). Used together with test_cycle_key to locate the execution.',
        },
        project_key: {
          type: 'string',
          description: 'Project key for the cycle lookup (optional — derived from test_cycle_key when omitted).',
        },
        status: {
          type: 'string',
          description: 'New execution status name. Common values: "Pass", "Fail", "In Progress", "Blocked", "Not Executed". Must match a status configured in your Zephyr project.',
        },
        comment: {
          type: 'string',
          description: 'Comment against the overall execution (e.g. failure details).',
        },
        environment: {
          type: 'string',
          description: 'Environment name assigned to the execution (e.g. "Chrome Latest Version").',
        },
        execution_time: {
          type: 'number',
          description: 'Actual execution time in milliseconds (optional).',
        },
        actual_end_date: {
          type: 'string',
          description: 'Actual end date in ISO format, e.g. "2024-05-20T13:15:13Z" (optional).',
        },
        executed_by_id: {
          type: 'string',
          description: 'Jira Account ID of the user who executed the test (optional).',
        },
        assigned_to_id: {
          type: 'string',
          description: 'Jira Account ID of the user the execution is assigned to (optional).',
        },
        steps: {
          type: 'array',
          description: 'Step-level results for the execution\'s test script, in order, via PUT /testexecutions/{key}/teststeps. The array must cover ALL steps of the execution — the API replaces the full step set, so a count mismatch returns 422. For a BDD test case the entire scenario is a SINGLE step, so pass exactly one entry (e.g. [{ "status": "Fail", "actual_result": "Form labels show raw keys instead of campaign template labels" }]) to fail the step. Setting the overall execution status still requires the separate "status" param. Not supported for executions that contain test-data rows (returns 422).',
          items: {
            type: 'object',
            properties: {
              status: {
                type: 'string',
                description: 'Step status name (e.g. "Pass", "Fail", "Blocked", "Not Executed"). Must match a status configured in your Zephyr project.',
              },
              actual_result: {
                type: 'string',
                description: 'Free-text actual result recorded against this step (optional).',
              },
            },
          },
        },
        bug_keys: {
          type: 'array',
          description: 'Jira issue keys to attach to the execution as bugs (e.g. ["PROJ-789"]). Each key is resolved to a numeric ID via the Jira REST API (requires JIRA_USERNAME + JIRA_API_TOKEN) and linked via POST /testexecutions/{key}/links/issues. Failures are reported as warnings and do not fail the call.',
          items: { type: 'string' },
        },
      },
    },
  },
  {
    name: 'get_test_cycles_for_issue',
    description: 'Get the Zephyr test cycles linked to a Jira issue (e.g. a story or epic). Calls GET /issuelinks/{issueKey}/testcycles and, by default, resolves each numeric cycle ID to its key (e.g. "PROJ-R123") and name. Use this to discover the test cycle referenced by a Jira ticket, then feed the key into list_executions_by_cycle / update_test_execution. Cloud only.',
    inputSchema: {
      type: 'object',
      properties: {
        issue_key: {
          type: 'string',
          description: 'Jira issue key whose linked test cycles to fetch (e.g. "PROJ-123").',
        },
        resolve_keys: {
          type: 'boolean',
          description: 'When true (default), resolve each cycle ID to its key + name via GET /testcycles/{id}. Set false to return raw numeric IDs only (faster, no extra calls).',
          default: true,
        },
      },
      required: ['issue_key'],
    },
  },
  {
    name: 'delete_test_run',
    description: 'Delete a specific test run (Data Center only — not supported on Cloud v2)',
    inputSchema: {
      type: 'object',
      properties: {
        test_run_key: {
          type: 'string',
          description: 'Test run key to delete (e.g., PROJ-R123)',
        },
      },
      required: ['test_run_key'],
    },
  },
  {
    name: 'add_test_cases_to_run',
    description: 'Add test cases to an existing test run (Cloud only — not supported on Data Center)',
    inputSchema: {
      type: 'object',
      properties: {
        test_run_key: {
          type: 'string',
          description: 'Test run key (e.g., PROJ-R161)',
        },
        test_case_keys: {
          type: 'array',
          description: 'Array of test case keys to add to the test run',
          items: { type: 'string' }
        },
      },
      required: ['test_run_key', 'test_case_keys'],
    },
  },
];

// MCP tool annotations (behavioral hints, protocol revision 2025-03-26+).
// Advisory only — clients use them for UX and safety, e.g. auto-approving
// read-only calls or confirming before a destructive delete. Every tool talks
// to the remote Zephyr/Jira API, so openWorldHint is true across the board.
const READ_ONLY = { readOnlyHint: true, openWorldHint: true };
const WRITE = { readOnlyHint: false, destructiveHint: false, openWorldHint: true };
const DESTRUCTIVE = { readOnlyHint: false, destructiveHint: true, openWorldHint: true };

const TOOL_ANNOTATIONS: Record<string, Record<string, boolean>> = {
  // Reads
  get_test_case: READ_ONLY,
  get_folders: READ_ONLY,
  get_test_run_cases: READ_ONLY,
  get_test_run: READ_ONLY,
  get_test_execution: READ_ONLY,
  search_test_cases_by_folder: READ_ONLY,
  search_test_runs: READ_ONLY,
  list_executions_by_cycle: READ_ONLY,
  get_test_cycles_for_issue: READ_ONLY,
  // Non-destructive writes (create / update / append)
  create_test_case: WRITE,
  update_test_case_bdd: WRITE,
  create_folder: WRITE,
  create_test_run: WRITE,
  update_test_run: WRITE,
  add_test_cases_to_run: WRITE,
  update_test_execution: WRITE,
  // Destructive
  delete_test_case: DESTRUCTIVE,
  delete_test_run: DESTRUCTIVE,
};

for (const tool of toolSchemas) {
  const annotations = TOOL_ANNOTATIONS[tool.name];
  if (annotations) (tool as { annotations?: unknown }).annotations = annotations;
}