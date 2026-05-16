import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { exec } from 'child_process';
import path from 'path';
import fs from 'fs';

// Custom plugin to handle API requests
const remindersApiPlugin = () => ({
  name: 'reminders-api',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url.startsWith('/api/reminders')) {
        const url = new URL(req.url, `http://${req.headers.host}`);
        
        if (req.method === 'GET') {
          // Read reminders
          exec('osascript -l JavaScript sync_reminders.js', { timeout: 15000 }, (error, stdout, stderr) => {
            res.setHeader('Content-Type', 'application/json');
            if (error) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: stderr || error.message }));
            } else {
              res.end(stdout);
            }
          });
          return;
        }
        
        if (req.method === 'POST' || req.method === 'DELETE') {
          let body = '';
          req.on('data', chunk => { body += chunk.toString(); });
          req.on('end', () => {
            try {
              const data = JSON.parse(body);
              res.setHeader('Content-Type', 'application/json');
              
              if (req.method === 'POST') {
                const title = data.title;
                const dueDate = data.dueDate || '';
                const listName = data.list || 'Anımsatıcılar';
                
                // Escape quotes for bash
                const safeTitle = title.replace(/"/g, '\\"');
                const safeDate = dueDate.replace(/"/g, '\\"');
                const safeList = listName.replace(/"/g, '\\"');
                
                exec(`osascript -l JavaScript api_add_reminder.js "${safeTitle}" "${safeDate}" "${safeList}"`, (err, stdout, stderr) => {
                  if (err) {
                    res.statusCode = 500;
                    res.end(JSON.stringify({ error: stderr || err.message }));
                  } else {
                    res.end(stdout);
                  }
                });
              } else if (req.method === 'DELETE') {
                const title = data.title;
                const listName = data.list || '';
                const safeTitle = title.replace(/"/g, '\\"');
                const safeList = listName.replace(/"/g, '\\"');
                
                exec(`osascript -l JavaScript api_complete_reminder.js "${safeTitle}" "${safeList}"`, (err, stdout, stderr) => {
                  if (err) {
                    res.statusCode = 500;
                    res.end(JSON.stringify({ error: stderr || err.message }));
                  } else {
                    res.end(stdout);
                  }
                });
              }
            } catch (e) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
          });
          return;
        }
      }
      
      if (req.url.startsWith('/api/spotify')) {
        if (req.method === 'GET') {
          exec('osascript -l JavaScript api_spotify.js', { timeout: 5000 }, (error, stdout, stderr) => {
            res.setHeader('Content-Type', 'application/json');
            if (error) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: stderr || error.message }));
            } else {
              res.end(stdout);
            }
          });
          return;
        }
        
        if (req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk.toString(); });
          req.on('end', () => {
            try {
              const data = JSON.parse(body);
              const command = data.command; // playpause, next, previous, play_uri
              const uri = data.uri || '';
              res.setHeader('Content-Type', 'application/json');
              
              if (['playpause', 'next', 'previous', 'play_uri'].includes(command)) {
                let execStr = `osascript -l JavaScript api_spotify_control.js "${command}"`;
                if (command === 'play_uri' && uri) {
                  const safeUri = uri.replace(/"/g, '\\"');
                  execStr += ` "${safeUri}"`;
                }
                
                exec(execStr, (err, stdout, stderr) => {
                  if (err) {
                    res.statusCode = 500;
                    res.end(JSON.stringify({ error: stderr || err.message }));
                  } else {
                    res.end(stdout);
                  }
                });
              } else {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'Invalid command' }));
              }
            } catch (e) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
          });
          return;
        }
      }
      
      if (req.url.startsWith('/api/mail')) {
        if (req.method === 'GET') {
          exec('osascript -l JavaScript api_mail.js', { timeout: 10000 }, (error, stdout, stderr) => {
            res.setHeader('Content-Type', 'application/json');
            if (error) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: stderr || error.message }));
            } else {
              res.end(stdout);
            }
          });
          return;
        }
      }
      if (req.url.startsWith('/api/health')) {
        const healthFilePath = path.resolve(__dirname, 'health_data.json');
        
        if (req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          try {
            if (fs.existsSync(healthFilePath)) {
              const data = fs.readFileSync(healthFilePath, 'utf8');
              res.end(data);
            } else {
              res.statusCode = 404;
              res.end(JSON.stringify({ error: 'No health data found' }));
            }
          } catch (e) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: e.message }));
          }
          return;
        }
        
        if (req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk.toString(); });
          req.on('end', () => {
            try {
              const data = JSON.parse(body);
              data.lastUpdated = new Date().toISOString();
              fs.writeFileSync(healthFilePath, JSON.stringify(data, null, 2));
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true }));
            } catch (e) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Invalid JSON or write error' }));
            }
          });
          return;
        }
      }
      
      next();
    });
  }
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), remindersApiPlugin()],
  server: {
    host: '0.0.0.0', // Allow network connections from iPhone
  }
});

