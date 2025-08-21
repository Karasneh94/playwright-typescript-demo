import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import 'dotenv/config';
import { generateEmailTemplate } from './email-templates.js';

class EmailReporter {
  constructor() {
    console.log('📧 EmailReporter: Creating transporter...');
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT),
      secure: process.env.EMAIL_PORT === '465',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    console.log('✅ EmailReporter: Transporter created');
  }

async getTestResults() {
  console.log('Getting test results...');
  try {
    const reportPath = path.join(process.cwd(), 'playwright-report', 'index.html');
    const jsonReportPath = path.join(process.cwd(), 'test-results', 'results.json');
    
    if (fs.existsSync(jsonReportPath)) {
      console.log('Found JSON report, parsing...');
      const jsonData = JSON.parse(fs.readFileSync(jsonReportPath, 'utf8'));
      
      // Use the stats object which contains the summary
      const stats = jsonData.stats;
      if (stats) {
        const total = (stats.expected || 0) + (stats.unexpected || 0) + (stats.skipped || 0);
        const passed = stats.expected || 0;
        const failed = stats.unexpected || 0;
        const skipped = stats.skipped || 0;
        
        console.log(`Parsed JSON stats: ${total} total, ${passed} passed, ${failed} failed, ${skipped} skipped`);
        
        return {
          summary: {
            total,
            passed,
            failed,
            skipped,
            duration: stats.duration || 0,
            startTime: new Date(stats.startTime || Date.now() - 60000),
            endTime: new Date(stats.startTime ? new Date(stats.startTime).getTime() + stats.duration : Date.now())
          },
          reportExists: fs.existsSync(reportPath),
          reportPath: reportPath
        };
      }
    }
    
    console.log('No JSON report found or invalid format');
    return {
      summary: {
        total: 0, passed: 0, failed: 0, skipped: 0, duration: 0,
        error: 'No valid JSON report found'
      },
      reportExists: fs.existsSync(reportPath),
      reportPath: reportPath
    };
    
  } catch (error) {
    console.error('Error parsing test results:', error);
    return {
      summary: {
        total: 0, passed: 0, failed: 0, skipped: 0, duration: 0,
        error: error.message
      },
      reportExists: false
    };
  }
}

parseTestResultsDirectory(testResultsDir) {
  try {
    const dirs = fs.readdirSync(testResultsDir).filter(item => {
      const fullPath = path.join(testResultsDir, item);
      return fs.statSync(fullPath).isDirectory();
    });

    let failed = 0;
    let passed = 0;

    dirs.forEach(dir => {
      if (dir.includes('failed') || fs.existsSync(path.join(testResultsDir, dir, 'test-failed-1.png'))) {
        failed++;
      } else {
        passed++;
      }
    });

    return {
      total: dirs.length,
      passed: Math.max(0, dirs.length - failed),
      failed: failed,
      skipped: 0,
      duration: 5000, // Estimate
      startTime: new Date(Date.now() - 30000),
      endTime: new Date()
    };
  } catch (error) {
    console.error('Error parsing test results directory:', error);
    return { total: 0, passed: 0, failed: 0, skipped: 0, duration: 0 };
  }
}

parseHtmlReport(reportPath) {
  try {
    const htmlContent = fs.readFileSync(reportPath, 'utf8');
    
    const totalMatch = htmlContent.match(/(\d+)\s+total/i) || htmlContent.match(/Total:\s*(\d+)/i);
    const passedMatch = htmlContent.match(/(\d+)\s+passed/i);
    const failedMatch = htmlContent.match(/(\d+)\s+failed/i);
    const skippedMatch = htmlContent.match(/(\d+)\s+skipped/i);
    
    return {
      total: totalMatch ? parseInt(totalMatch[1]) : 0,
      passed: passedMatch ? parseInt(passedMatch[1]) : 0,
      failed: failedMatch ? parseInt(failedMatch[1]) : 0,
      skipped: skippedMatch ? parseInt(skippedMatch[1]) : 0,
      duration: 5000,
      startTime: new Date(Date.now() - 30000),
      endTime: new Date()
    };
  } catch (error) {
    console.error('Error parsing HTML report:', error);
    return { total: 0, passed: 0, failed: 0, skipped: 0, duration: 0 };
  }
}

parseJsonResults(jsonData) {
  // Implementation for JSON parsing
  let total = 0, passed = 0, failed = 0, skipped = 0;
  
  jsonData.suites?.forEach(suite => {
    suite.specs?.forEach(spec => {
      spec.tests?.forEach(test => {
        total++;
        const status = test.results?.[0]?.status;
        if (status === 'passed') passed++;
        else if (status === 'failed') failed++;
        else if (status === 'skipped') skipped++;
      });
    });
  });
  
  return {
    total, passed, failed, skipped,
    duration: jsonData.stats?.duration || 0,
    startTime: new Date(jsonData.stats?.startTime || Date.now() - 60000),
    endTime: new Date(jsonData.stats?.endTime || Date.now())
  };
}

  async findScreenshots(dir, screenshots = []) {
    try {
      if (!fs.existsSync(dir)) return screenshots;
      
      const files = fs.readdirSync(dir);
      files.forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
          this.findScreenshots(fullPath, screenshots);
        } else if (file.endsWith('.png') || file.endsWith('.jpg')) {
          screenshots.push(fullPath);
        }
      });
    } catch (error) {
      console.log('⚠️ No screenshots found');
    }
    return screenshots;
  }

  async sendReport() {
    try {
      console.log('📧 EmailReporter: Starting sendReport...');
      
      const testResults = await this.getTestResults();
      console.log('📊 EmailReporter: Got test results, generating email...');
      
      const emailContent = generateEmailTemplate(testResults.summary);
      console.log('✅ EmailReporter: Email content generated');
      
      const subject = (process.env.EMAIL_SUBJECT || 'Playwright Test Report - {{DATE}}')
        .replace('{{DATE}}', new Date().toLocaleDateString());
      
      const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: process.env.EMAIL_TO,
        cc: process.env.EMAIL_CC || '',
        subject: subject,
        html: emailContent,
        attachments: []
      };

      console.log('📨 EmailReporter: Mail options:', {
        from: mailOptions.from,
        to: mailOptions.to,
        subject: mailOptions.subject
      });

      // Attach HTML report if it exists
      if (testResults.reportExists) {
        console.log('📎 EmailReporter: Attaching HTML report');
        mailOptions.attachments.push({
          filename: 'playwright-report.html',
          path: testResults.reportPath,
          contentType: 'text/html'
        });
      } else {
        console.log('⚠️ EmailReporter: No HTML report found to attach');
      }

      // Attach screenshots if any failed tests exist
      const screenshotsPath = path.join(process.cwd(), 'test-results');
      if (fs.existsSync(screenshotsPath)) {
        console.log('🔍 EmailReporter: Looking for screenshots...');
        const screenshots = await this.findScreenshots(screenshotsPath);
        
        // Limit to first 5 screenshots to avoid large emails
        const limitedScreenshots = screenshots.slice(0, 5);
        limitedScreenshots.forEach(screenshot => {
          console.log('📎 EmailReporter: Attaching screenshot:', path.basename(screenshot));
          mailOptions.attachments.push({
            filename: path.basename(screenshot),
            path: screenshot,
            contentType: 'image/png'
          });
        });
        
        if (screenshots.length > 5) {
          console.log(`📎 EmailReporter: Limited to 5 screenshots (found ${screenshots.length})`);
        }
      }

      console.log('📤 EmailReporter: Sending email...');
      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Test report sent successfully!');
      console.log('📬 Message ID:', info.messageId);
      console.log('📨 Recipients:', process.env.EMAIL_TO);
      
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('❌ Failed to send test report:', error);
      console.error('❌ Error details:', error.stack);
      return { success: false, error: error.message };
    }
  }

  async testConnection() {
    try {
      console.log('🔍 EmailReporter: Testing connection...');
      await this.transporter.verify();
      console.log('✅ Email server connection successful');
      return true;
    } catch (error) {
      console.error('❌ Email server connection failed:', error);
      return false;
    }
  }
}

// Main execution - runs when file is called directly
console.log('🚀 EmailReporter: Starting email report process...');

async function main() {
  try {
    const reporter = new EmailReporter();
    
    const connected = await reporter.testConnection();
    if (connected) {
      console.log('📧 Connection successful, sending report...');
      const result = await reporter.sendReport();
      
      if (result.success) {
        console.log('🎉 Email report process completed successfully!');
        process.exit(0);
      } else {
        console.error('❌ Email report failed:', result.error);
        process.exit(1);
      }
    } else {
      console.error('❌ Please check your email configuration in .env file');
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Unexpected error in main:', error);
    process.exit(1);
  }
}

// Run the main function
main();

export default EmailReporter;