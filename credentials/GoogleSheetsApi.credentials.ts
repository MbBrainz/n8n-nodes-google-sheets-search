import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class GoogleSheetsApi implements ICredentialType {
	name = 'googleSheetsApi';
	displayName = 'Google Sheets API';
	documentationUrl = 'https://developers.google.com/sheets/api';
	properties: INodeProperties[] = [
		{
			displayName: 'Authentication',
			name: 'authentication',
			type: 'options',
			options: [
				{
					name: 'Service Account',
					value: 'serviceAccount',
				},
				{
					name: 'OAuth2',
					value: 'oAuth2',
				},
			],
			default: 'serviceAccount',
		},
		{
			displayName: 'Service Account Email',
			name: 'email',
			type: 'string',
			displayOptions: {
				show: {
					authentication: ['serviceAccount'],
				},
			},
			default: '',
			description: 'The email address of the service account',
		},
		{
			displayName: 'Private Key',
			name: 'privateKey',
			type: 'string',
			typeOptions: {
				password: true,
				multiline: true,
			},
			displayOptions: {
				show: {
					authentication: ['serviceAccount'],
				},
			},
			default: '',
			description: 'The private key for the service account in PEM format',
		},
		{
			displayName: 'Client ID',
			name: 'clientId',
			type: 'string',
			displayOptions: {
				show: {
					authentication: ['oAuth2'],
				},
			},
			default: '',
			description: 'The OAuth2 client ID',
		},
		{
			displayName: 'Client Secret',
			name: 'clientSecret',
			type: 'string',
			typeOptions: {
				password: true,
			},
			displayOptions: {
				show: {
					authentication: ['oAuth2'],
				},
			},
			default: '',
			description: 'The OAuth2 client secret',
		},
		{
			displayName: 'Refresh Token',
			name: 'refreshToken',
			type: 'string',
			typeOptions: {
				password: true,
			},
			displayOptions: {
				show: {
					authentication: ['oAuth2'],
				},
			},
			default: '',
			description: 'The OAuth2 refresh token',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://sheets.googleapis.com/v4',
			url: '/spreadsheets/test',
			method: 'GET',
		},
	};
}