# n8n-nodes-google-sheets-search

![n8n.io - Workflow Automation](https://raw.githubusercontent.com/n8n-io/n8n/master/assets/n8n-logo.png)

A powerful n8n community node for flexible Google Sheets searches with JSON-based criteria and API-driven data retrieval. Perfect for web3 engineers managing large contact databases (10k+ rows) and automating data workflows.

## Features

- 🔍 **Flexible JSON-based Search Criteria**: Query rows using dynamic criteria like `{ "Name": "John", "City": "York" }`
- 📊 **Complete Data Return**: Returns full matching rows as structured JSON arrays
- 🔐 **Multiple Authentication Methods**: Supports both OAuth2 and Service Account authentication
- 🚀 **Performance Optimized**: Client-side filtering with optional range fetching for large datasets
- 📄 **Pagination Support**: Handle large result sets with limit and offset options
- 🔄 **Retry Logic**: Built-in retry mechanism for API rate limits with exponential backoff
- ⚡ **Match Types**: Support for both exact and partial string matching
- 🎛️ **Flexible Configuration**: Case-sensitive matching, custom data ranges, header row selection

## Installation

### Community Nodes (Recommended)

1. Go to **Settings > Community Nodes** in your n8n instance
2. Select **Install**
3. Enter `n8n-nodes-google-sheets-search`
4. Agree to the risks of using community nodes
5. Select **Install**

After installation restart n8n to register the new nodes.

### Manual Installation

1. Navigate to your n8n installation folder
2. Go to the `node_modules` directory
3. Clone this repository:
   ```bash
   git clone https://github.com/mauritsbos/n8n-nodes-google-sheets-search.git
   ```
4. Navigate to the node folder and install dependencies:
   ```bash
   cd n8n-nodes-google-sheets-search
   npm install
   npm run build
   ```
5. Restart n8n

## Authentication Setup

### Option 1: Service Account (Recommended)

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Select or create a project
3. Enable the Google Sheets API
4. Create a Service Account:
   - Go to **IAM & Admin > Service Accounts**
   - Click **Create Service Account**
   - Fill in the details and create
5. Generate credentials:
   - Click on the created service account
   - Go to **Keys** tab
   - Click **Add Key > Create New Key**
   - Choose JSON format and download
6. Share your Google Sheet with the service account email
7. In n8n, create new credentials:
   - **Authentication**: Service Account
   - **Service Account Email**: Copy from the JSON file (`client_email`)
   - **Private Key**: Copy from the JSON file (`private_key`)

### Option 2: OAuth2

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Enable the Google Sheets API
3. Create OAuth2 credentials:
   - Go to **APIs & Services > Credentials**
   - Click **Create Credentials > OAuth 2.0 Client IDs**
   - Configure consent screen if needed
   - Choose **Web application**
   - Add your n8n instance URL to authorized redirect URIs
4. In n8n, create new credentials:
   - **Authentication**: OAuth2
   - **Client ID**: From Google Console
   - **Client Secret**: From Google Console
   - **Refresh Token**: Obtain through OAuth flow

## Usage

### Basic Search

Search for rows where the "Name" column contains "John":

```json
{
  "Name": "John"
}
```

### Multi-column Search

Search for rows where "Name" contains "John" AND "City" contains "York":

```json
{
  "Name": "John",
  "City": "York"
}
```

### Configuration Options

- **Spreadsheet ID**: Found in your Google Sheet URL
- **Sheet Name**: The name of the tab/sheet to search
- **Search Criteria**: JSON object with column names as keys
- **Match Type**: 
  - **Partial Match**: Find cells containing the search value
  - **Exact Match**: Find cells that exactly match the search value
- **Header Row**: Row number containing column headers (default: 1)
- **Data Range**: Optional range specification (e.g., "A:Z" or "A1:Z1000")

### Additional Options

- **Limit Results**: Maximum number of rows to return (default: 50)
- **Skip Results**: Number of matching rows to skip for pagination
- **Case Sensitive**: Whether to perform case-sensitive matching
- **Return Headers**: Include column headers in the output

## Use Cases

### Web3 Contact Management
```json
{
  "Wallet": "0x123...",
  "Project": "DeFi"
}
```

### Customer Database Queries
```json
{
  "Status": "Active",
  "Tier": "Premium"
}
```

### Event Participant Search
```json
{
  "Event": "Conference 2024",
  "Attendance": "Confirmed"
}
```

## Error Handling

The node includes comprehensive error handling:

- **Rate Limiting**: Automatic retry with exponential backoff for API quota limits
- **Invalid JSON**: Clear error messages for malformed search criteria
- **Missing Sheets**: Proper error reporting for non-existent spreadsheets or sheets
- **Authentication Issues**: Detailed error messages for credential problems

## Performance Considerations

- **Large Datasets**: For sheets with 10k+ rows, consider using the `dataRange` parameter to limit the search area
- **API Quotas**: Google Sheets API has quotas; the node includes retry logic for rate limits
- **Client-side Filtering**: All filtering is done client-side after fetching data, ensuring flexibility but requiring sufficient data retrieval

## Development

To contribute or modify this node:

```bash
git clone https://github.com/mauritsbos/n8n-nodes-google-sheets-search.git
cd n8n-nodes-google-sheets-search
npm install
npm run build
npm run lint
```

## License

[MIT](LICENSE.md)

## Support

- 📁 [Issues](https://github.com/mauritsbos/n8n-nodes-google-sheets-search/issues)
- 📖 [n8n Community Documentation](https://docs.n8n.io/integrations/creating-nodes/)
- 💬 [n8n Community Forum](https://community.n8n.io/)

---

Built with ❤️ for the n8n community by web3 engineers, for web3 engineers.