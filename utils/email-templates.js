function generateEmailTemplate(testSummary) {
  const {
    total = 0,
    passed = 0,
    failed = 0,
    skipped = 0,
    duration = 0,
    startTime = new Date(),
    endTime = new Date(),
    error
  } = testSummary;

  const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : 0;
  const durationMinutes = Math.round(duration / 1000 / 60 * 100) / 100;
  const status = failed > 0 ? 'FAILED' : passed > 0 ? 'PASSED' : 'NO TESTS';
  const statusColor = failed > 0 ? '#e74c3c' : passed > 0 ? '#27ae60' : '#f39c12';
  const statusEmoji = failed > 0 ? '❌' : passed > 0 ? '✅' : '⚠️';

  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Playwright Test Report</title>
        <style>
            body { 
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                line-height: 1.6; 
                color: #333; 
                max-width: 800px; 
                margin: 0 auto; 
                padding: 20px;
                background-color: #f8f9fa;
            }
            .header { 
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white; 
                padding: 30px; 
                border-radius: 10px 10px 0 0; 
                text-align: center;
                margin-bottom: 0;
            }
            .container {
                background: white;
                border-radius: 0 0 10px 10px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                overflow: hidden;
            }
            .content { 
                padding: 30px; 
            }
            .status-badge {
                display: inline-block;
                padding: 8px 16px;
                border-radius: 20px;
                font-weight: bold;
                color: white;
                background-color: ${statusColor};
                margin: 10px 0;
            }
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 20px;
                margin: 30px 0;
            }
            .stat-card {
                text-align: center;
                padding: 20px;
                border-radius: 10px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                transition: transform 0.2s;
            }
            .stat-card:hover {
                transform: translateY(-2px);
            }
            .stat-card.passed { background: #d4edda; border-left: 4px solid #27ae60; }
            .stat-card.failed { background: #f8d7da; border-left: 4px solid #e74c3c; }
            .stat-card.skipped { background: #fff3cd; border-left: 4px solid #f39c12; }
            .stat-card.total { background: #e7f3ff; border-left: 4px solid #007bff; }
            .stat-number {
                font-size: 2em;
                font-weight: bold;
                display: block;
            }
            .stat-label {
                color: #666;
                text-transform: uppercase;
                font-size: 0.9em;
                margin-top: 5px;
            }
            .details {
                background: #f8f9fa;
                padding: 20px;
                border-radius: 8px;
                margin: 20px 0;
            }
            .footer {
                text-align: center;
                color: #666;
                font-size: 0.9em;
                padding: 20px;
                border-top: 1px solid #eee;
            }
            .progress-bar {
                width: 100%;
                height: 20px;
                background: #f0f0f0;
                border-radius: 10px;
                overflow: hidden;
                margin: 15px 0;
            }
            .progress-fill {
                height: 100%;
                background: linear-gradient(90deg, #27ae60, #2ecc71);
                width: ${passRate}%;
                transition: width 0.3s ease;
            }
            .error-message {
                background: #f8d7da;
                color: #721c24;
                padding: 15px;
                border-radius: 5px;
                border-left: 4px solid #e74c3c;
                margin: 20px 0;
            }
            @media (max-width: 600px) {
                .stats-grid {
                    grid-template-columns: repeat(2, 1fr);
                }
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>${statusEmoji} ${process.env.PROJECT_NAME || 'Playwright Test Report'}</h1>
                <div class="status-badge">${status}</div>
            </div>
            
            <div class="content">
                ${error ? `
                    <div class="error-message">
                        <strong>Error:</strong> ${error}
                    </div>
                ` : ''}
                
                <div class="stats-grid">
                    <div class="stat-card total">
                        <span class="stat-number">${total}</span>
                        <div class="stat-label">Total Tests</div>
                    </div>
                    <div class="stat-card passed">
                        <span class="stat-number">${passed}</span>
                        <div class="stat-label">Passed</div>
                    </div>
                    <div class="stat-card failed">
                        <span class="stat-number">${failed}</span>
                        <div class="stat-label">Failed</div>
                    </div>
                    <div class="stat-card skipped">
                        <span class="stat-number">${skipped}</span>
                        <div class="stat-label">Skipped</div>
                    </div>
                </div>

                <div style="text-align: center; margin: 30px 0;">
                    <h3>Pass Rate: ${passRate}%</h3>
                    <div class="progress-bar">
                        <div class="progress-fill"></div>
                    </div>
                </div>

                <div class="details">
                    <h3>📊 Test Execution Details</h3>
                    <p><strong>🏗️ Project:</strong> ${process.env.PROJECT_NAME || 'Playwright Demo'}</p>
                    <p><strong>🌍 Environment:</strong> ${process.env.ENVIRONMENT || 'staging'}</p>
                    <p><strong>⏰ Start Time:</strong> ${new Date(startTime).toLocaleString()}</p>
                    <p><strong>🏁 End Time:</strong> ${new Date(endTime).toLocaleString()}</p>
                    <p><strong>⏱️ Duration:</strong> ${durationMinutes} minutes</p>
                    <p><strong>🖥️ Generated:</strong> ${new Date().toLocaleString()}</p>
                </div>

                ${failed > 0 ? `
                    <div class="error-message">
                        <strong>⚠️ Action Required:</strong> ${failed} test(s) failed and require attention.
                        Please check the attached report and screenshots for details.
                    </div>
                ` : `
                    <div style="background: #d4edda; color: #155724; padding: 15px; border-radius: 5px; border-left: 4px solid #27ae60;">
                        <strong>🎉 Great job!</strong> All tests are passing successfully.
                    </div>
                `}
            </div>

            <div class="footer">
                <p>📎 Detailed HTML report and screenshots are attached to this email.</p>
                <p>Generated by Playwright Test Automation | ${new Date().getFullYear()}</p>
            </div>
        </div>
    </body>
    </html>
  `;
}

export { generateEmailTemplate };