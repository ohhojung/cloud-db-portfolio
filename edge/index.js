const { DynamoDBClient, GetItemCommand } = require("@aws-sdk/client-dynamodb");
const db = new DynamoDBClient({ region: "us-east-1" });

exports.handler = async (event) => {
  const request = event.Records[0].cf.request;
  const unavailable = (status, statusDescription) => ({
    status, statusDescription,
    headers: { "cache-control": [{ key: "Cache-Control", value: "no-store" }] }
  });
  try {
    const { Item } = await db.send(new GetItemCommand({
      TableName: "PortfolioPublicAssetRoutes",
      Key: { path: { S: request.uri } },
      ConsistentRead: true
    }));
    const key = Item?.objectKey?.S;
    if (!key || !/^assets\/[a-z0-9-]+\.(pdf|png)$/.test(key)) {
      return unavailable("404", "Not Found");
    }
    request.uri = "/" + key;
    return request;
  } catch (error) {
    console.error("Asset lookup failed", error.name);
    return unavailable("503", "Service Unavailable");
  }
};
