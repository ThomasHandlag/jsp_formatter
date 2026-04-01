import * as assert from 'assert';

// You can import and use all API from the 'vscode' module
// as well as import your extension to test it
import * as vscode from 'vscode';
import { JSPFormatter } from '../jspFormatter';
// import * as myExtension from '../../extension';

suite('Extension Test Suite', () => {
	vscode.window.showInformationMessage('Start all tests.');

	const formatter = new JSPFormatter() as unknown as {
		formatJSP(content: string, options: { tabSize: number; insertSpaces: boolean }): string;
	};

	test('Sample test', () => {
		assert.strictEqual(-1, [1, 2, 3].indexOf(5));
		assert.strictEqual(-1, [1, 2, 3].indexOf(0));
	});

	test('formats else-if chains inside script blocks without drifting indentation', () => {
		const input = [
			'<script>',
			'function ouvrirPopup(type) {',
			'if (type === "departement") {',
			'console.log("departement");',
			'} else if (type === "commune") {',
			'console.log("commune");',
			'} else if (type === "voie") {',
			'console.log("voie");',
			'}',
			'}',
			'</script>'
		].join('\n');

		const expected = [
			'<script>',
			'    function ouvrirPopup(type) {',
			'        if (type === "departement") {',
			'            console.log("departement");',
			'        } else if (type === "commune") {',
			'            console.log("commune");',
			'        } else if (type === "voie") {',
			'            console.log("voie");',
			'        }',
			'    }',
			'</script>'
		].join('\n');

		assert.strictEqual(
			formatter.formatJSP(input, { tabSize: 4, insertSpaces: true }),
			expected
		);
	});
});
