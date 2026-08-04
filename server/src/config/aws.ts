import { CloudWatchClient } from '@aws-sdk/client-cloudwatch';
import { EC2Client } from '@aws-sdk/client-ec2';
import { SNSClient } from '@aws-sdk/client-sns';
import dotenv from 'dotenv';

dotenv.config();

export const AWS_REGION = process.env.AWS_REGION || 'us-east-1';
export const USE_MOCK_DATA = process.env.USE_MOCK_DATA === 'true' || !process.env.AWS_ACCESS_KEY_ID;

const clientConfig = {
  region: AWS_REGION,
  ...(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
    ? {
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        },
      }
    : {}),
};

export const cloudWatchClient = new CloudWatchClient(clientConfig);
export const ec2Client = new EC2Client(clientConfig);
export const snsClient = new SNSClient(clientConfig);

console.log(`[AWS Config] Configured Region: ${AWS_REGION} | Mode: ${USE_MOCK_DATA ? 'MOCK / DEMO' : 'LIVE AWS SDK'}`);
