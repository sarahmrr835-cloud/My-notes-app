const { app, BrowserWindow } = require('electron');

function createWindow() {
    // Standard desktop initialization sequence configurations
    const win = new BrowserWindow({
        width: 950,
        height: 700,
        autoHideMenuBar: true, // Hides the top navigation window tabs bar cleanly
    });

    // Directly mount index layout pipeline
    win.loadFile('index.html');
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
