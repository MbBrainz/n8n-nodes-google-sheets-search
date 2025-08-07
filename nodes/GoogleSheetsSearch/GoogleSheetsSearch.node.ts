import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionType, NodeOperationError } from 'n8n-workflow';
import { google } from 'googleapis';
import { setTimeout } from 'timers';

interface SearchCriteria {
	[key: string]: string | number;
}

export class GoogleSheetsSearch implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Google Sheets Search',
		name: 'googleSheetsSearch',
		icon: 'file:googlesheets.svg',
		group: ['input'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["spreadsheetId"]}}',
		description: 'Search Google Sheets with flexible JSON criteria for large datasets',
		defaults: {
			name: 'Google Sheets Search',
		},
		inputs: [NodeConnectionType.Main],
		outputs: [NodeConnectionType.Main],
		credentials: [
			{
				name: 'googleSheetsApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Search Rows',
						value: 'searchRows',
						description: 'Search for rows matching criteria',
						action: 'Search for rows matching criteria',
					},
				],
				default: 'searchRows',
			},
			{
				displayName: 'Spreadsheet ID',
				name: 'spreadsheetId',
				type: 'string',
				required: true,
				default: '',
				placeholder: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',
				description: 'The ID of the spreadsheet to search in. Found in the URL of your Google Sheet.',
			},
			{
				displayName: 'Sheet Name',
				name: 'sheetName',
				type: 'string',
				required: true,
				default: 'Sheet1',
				description: 'The name of the sheet/tab to search in',
			},
			{
				displayName: 'Search Criteria',
				name: 'searchCriteria',
				type: 'json',
				default: '{"Name": "John", "City": "York"}',
				description: 'JSON object with column names as keys and search values. Supports partial matching.',
				placeholder: '{"Name": "John", "City": "York"}',
			},
			{
				displayName: 'Match Type',
				name: 'matchType',
				type: 'options',
				options: [
					{
						name: 'Partial Match',
						value: 'partial',
						description: 'Find rows where column values contain the search criteria',
					},
					{
						name: 'Exact Match',
						value: 'exact',
						description: 'Find rows where column values exactly match the search criteria',
					},
				],
				default: 'partial',
				description: 'How to match the search criteria against column values',
			},
			{
				displayName: 'Header Row',
				name: 'headerRow',
				type: 'number',
				default: 1,
				description: 'Row number that contains the column headers (1-based)',
			},
			{
				displayName: 'Data Range',
				name: 'dataRange',
				type: 'string',
				default: '',
				placeholder: 'A:Z or A1:Z1000',
				description: 'Optional: Specify the range to search (e.g., A:Z or A1:Z1000). Leave empty to search entire sheet.',
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				options: [
					{
						displayName: 'Limit Results',
						name: 'limit',
						type: 'number',
						typeOptions: {
							minValue: 1,
						},
						default: 50,
						description: 'Max number of results to return',
					},
					{
						displayName: 'Skip Results',
						name: 'offset',
						type: 'number',
						default: 0,
						description: 'Number of matching rows to skip (for pagination)',
					},
					{
						displayName: 'Case Sensitive',
						name: 'caseSensitive',
						type: 'boolean',
						default: false,
						description: 'Whether to perform case-sensitive matching',
					},
					{
						displayName: 'Return Headers',
						name: 'returnHeaders',
						type: 'boolean',
						default: true,
						description: 'Whether to include column headers in the output',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const credentials = await this.getCredentials('googleSheetsApi');
				const operation = this.getNodeParameter('operation', i) as string;
				
				if (operation === 'searchRows') {
					const result = await searchRows.call(this, i, credentials);
					returnData.push(...result);
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: error.message },
						error,
						pairedItem: i,
					});
				} else {
					throw new NodeOperationError(this.getNode(), error, { itemIndex: i });
				}
			}
		}

		return [returnData];
	}

}

async function searchRows(
	this: IExecuteFunctions,
	itemIndex: number,
	credentials: any,
): Promise<INodeExecutionData[]> {
		const spreadsheetId = this.getNodeParameter('spreadsheetId', itemIndex) as string;
		const sheetName = this.getNodeParameter('sheetName', itemIndex) as string;
		const searchCriteriaStr = this.getNodeParameter('searchCriteria', itemIndex) as string;
		const matchType = this.getNodeParameter('matchType', itemIndex) as 'partial' | 'exact';
		const headerRow = this.getNodeParameter('headerRow', itemIndex) as number;
		const dataRange = this.getNodeParameter('dataRange', itemIndex) as string;
		const additionalOptions = this.getNodeParameter('additionalOptions', itemIndex) as any;

		let searchCriteria: SearchCriteria;
		try {
			searchCriteria = JSON.parse(searchCriteriaStr);
		} catch (error) {
			throw new NodeOperationError(
				this.getNode(),
				`Invalid JSON in search criteria: ${error.message}`,
				{ itemIndex },
			);
		}

		// Initialize Google Sheets API
		const auth = getGoogleAuth(credentials);
		const sheets = google.sheets({ version: 'v4', auth });

		// Determine the range to fetch
		let range = sheetName;
		if (dataRange) {
			range = `${sheetName}!${dataRange}`;
		}

		// Fetch data with retry logic
		let sheetData: any;
		const maxRetries = 3;
		let retryCount = 0;

		while (retryCount < maxRetries) {
			try {
				const response = await sheets.spreadsheets.values.get({
					spreadsheetId,
					range,
					valueRenderOption: 'UNFORMATTED_VALUE',
					dateTimeRenderOption: 'FORMATTED_STRING',
				});
				sheetData = response.data.values;
				break;
			} catch (error: any) {
				retryCount++;
				if (error.code === 429 && retryCount < maxRetries) {
					// Rate limit exceeded, wait before retrying
					await wait(Math.pow(2, retryCount) * 1000);
					continue;
				}
				throw new NodeOperationError(
					this.getNode(),
					`Failed to fetch sheet data: ${error.message}`,
					{ itemIndex },
				);
			}
		}

		if (!sheetData || sheetData.length === 0) {
			return [];
		}

		// Get headers
		const headers = sheetData[headerRow - 1];
		if (!headers) {
			throw new NodeOperationError(
				this.getNode(),
				`Header row ${headerRow} not found`,
				{ itemIndex },
			);
		}

		// Filter data based on search criteria
		const dataRows = sheetData.slice(headerRow);
		const matchingRows = filterRows(
			dataRows,
			headers,
			searchCriteria,
			matchType,
			additionalOptions.caseSensitive || false,
		);

		// Apply pagination
		const limit = additionalOptions.limit || matchingRows.length;
		const offset = additionalOptions.offset || 0;
		const paginatedRows = matchingRows.slice(offset, offset + limit);

		// Convert to output format
		const returnData: INodeExecutionData[] = paginatedRows.map((row: any[]) => {
			const rowData: any = {};
			
			// Add headers if requested
			if (additionalOptions.returnHeaders !== false) {
				headers.forEach((header: string, index: number) => {
					rowData[header] = row[index] || null;
				});
			} else {
				// Return as array if headers not requested
				return { json: { row } };
			}

			return { json: rowData };
		});

		return returnData;
}

function filterRows(
		rows: any[][],
		headers: string[],
		searchCriteria: SearchCriteria,
		matchType: 'partial' | 'exact',
		caseSensitive: boolean,
	): any[][] {
		return rows.filter((row) => {
			return Object.entries(searchCriteria).every(([columnName, searchValue]) => {
				const columnIndex = headers.findIndex((header) => header === columnName);
				if (columnIndex === -1) {
					return false; // Column not found
				}

				const cellValue = row[columnIndex];
				if (cellValue === undefined || cellValue === null) {
					return false;
				}

				const cellStr = String(cellValue);
				const searchStr = String(searchValue);

				if (!caseSensitive) {
					return matchValue(cellStr.toLowerCase(), searchStr.toLowerCase(), matchType);
				}

				return matchValue(cellStr, searchStr, matchType);
			});
		});
}

function matchValue(cellValue: string, searchValue: string, matchType: 'partial' | 'exact'): boolean {
		if (matchType === 'exact') {
			return cellValue === searchValue;
		} else {
			return cellValue.includes(searchValue);
		}
}

function getGoogleAuth(credentials: any) {
		if (credentials.authentication === 'serviceAccount') {
			return new google.auth.GoogleAuth({
				credentials: {
					client_email: credentials.email,
					private_key: credentials.privateKey.replace(/\\n/g, '\n'),
				},
				scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
			});
		} else {
			// OAuth2
			const oauth2Client = new google.auth.OAuth2(
				credentials.clientId,
				credentials.clientSecret,
			);
			oauth2Client.setCredentials({
				refresh_token: credentials.refreshToken,
			});
			return oauth2Client;
		}
}

async function wait(ms: number): Promise<void> {
		return new Promise((resolve) => {
			setTimeout(resolve, ms);
		});
}