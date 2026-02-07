# Demo01 - Health Insurance Plan REST API

A REST API system for managing health insurance plans with Redis storage, JSON Schema validation, and ETag support for conditional reads.

## Features

- **REST API Operations**
  - POST: Create new health insurance plan
  - GET: Retrieve plan with conditional read support
  - DELETE: Remove plan from database

- **JSON Schema Validation**
  - Validates incoming data against predefined schema
  - Ensures data integrity and structure

- **ETag Support**
  - Implements conditional GET requests
  - Returns 304 Not Modified when data hasn't changed
  - Reduces bandwidth usage

- **Redis Storage**
  - Fast key-value storage
  - Nested object support
  - Persistent data storage

## Technologies Used

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Redis** - Key-value database
- **AJV** - JSON Schema validator

## Prerequisites

- Node.js (v14 or higher)
- Redis server
- Postman (for testing)

## Installation

1. Clone the repository
```bash
git clone https://github.com/katakam4601/INFO7255-37272-Adv-Big-Data-App-Indexing-SEC-01-Spring-2026.git
cd demo01
```

2. Install dependencies
```bash
npm install
```

3. Start Redis server
```bash
redis-server
```

4. Start the application
```bash
node server.js
```

Server will run on `http://localhost:3000`

## API Endpoints

### Create Plan
- **Method:** POST
- **URL:** `http://localhost:3000/v1/plan`
- **Body:** JSON (see example below)
- **Response:** 201 Created

### Read Plan
- **Method:** GET
- **URL:** `http://localhost:3000/v1/plan/{objectId}`
- **Response:** 200 OK with plan data and ETag header

### Conditional Read
- **Method:** GET
- **URL:** `http://localhost:3000/v1/plan/{objectId}`
- **Header:** `If-None-Match: {etag-value}`
- **Response:** 304 Not Modified (if unchanged)

### Delete Plan
- **Method:** DELETE
- **URL:** `http://localhost:3000/v1/plan/{objectId}`
- **Response:** 204 No Content

## Example JSON
```json
{
  "planCostShares": {
    "deductible": 2000,
    "_org": "example.com",
    "copay": 23,
    "objectId": "1234vxc2324sdf-501",
    "objectType": "membercostshare"
  },
  "linkedPlanServices": [{
    "linkedService": {
      "_org": "example.com",
      "objectId": "1234520xvc30asdf-502",
      "objectType": "service",
      "name": "Yearly physical"
    },
    "planserviceCostShares": {
      "deductible": 10,
      "_org": "example.com",
      "copay": 0,
      "objectId": "1234512xvc1314asdfs-503",
      "objectType": "membercostshare"
    },
    "_org": "example.com",
    "objectId": "27283xvx9asdff-504",
    "objectType": "planservice"
  }],
  "_org": "example.com",
  "objectId": "12xvxc345ssdsds-508",
  "objectType": "plan",
  "planType": "inNetwork",
  "creationDate": "12-12-2017"
}
```

## Testing with Postman

1. **Create Plan:** POST to `/v1/plan` with JSON body
2. **Read Plan:** GET to `/v1/plan/12xvxc345ssdsds-508`
3. **Test ETag:** Add `If-None-Match` header with ETag value from previous response
4. **Delete Plan:** DELETE to `/v1/plan/12xvxc345ssdsds-508`

## Project Structure
```
demo01/
├── .gitignore
├── package.json
├── schema.json       # JSON Schema for validation
├── server.js         # Main application file
└── README.md         # This file
```

## Status Codes

- **200 OK** - Successful GET request
- **201 Created** - Plan created successfully
- **204 No Content** - Plan deleted successfully
- **304 Not Modified** - Data unchanged (ETag match)
- **400 Bad Request** - Invalid JSON data
- **404 Not Found** - Plan not found
- **409 Conflict** - Plan already exists
- **500 Internal Server Error** - Server error

## Author

Katakam Saikumar

## Course

INFO7255 - Advanced Big Data Applications and Indexing