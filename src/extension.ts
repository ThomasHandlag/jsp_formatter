// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import { JSPFormatter } from './jspFormatter';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('JSP Formatter extension is now active!');

	// Register the JSP formatter
	const jspSelector: vscode.DocumentSelector = [
		{ language: 'jsp', scheme: 'file' },
		{ language: 'jsp', scheme: 'untitled' },
		{ pattern: '**/*.jsp' }
	];

	const formatter = new JSPFormatter();
	const formatterRegistration = vscode.languages.registerDocumentFormattingEditProvider(
		jspSelector,
		formatter
	);

	context.subscriptions.push(formatterRegistration);

	// Register format command
	const formatCommand = vscode.commands.registerCommand('jsp-formatter.format', () => {
		const editor = vscode.window.activeTextEditor;
		if (editor && editor.document.languageId === 'jsp') {
			vscode.commands.executeCommand('editor.action.formatDocument');
		} else {
			vscode.window.showWarningMessage('Please open a JSP file to format.');
		}
	});

	context.subscriptions.push(formatCommand);
}

// This method is called when your extension is deactivated
export function deactivate() {}
