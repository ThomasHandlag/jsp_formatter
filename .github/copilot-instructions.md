# JSP Formatter VS Code Extension

## Project Overview
This is a VS Code extension for formatting JSP (JavaServer Pages) files that handles:
- HTML
- JavaScript
- Java
- CSS
- JSP-specific syntax and comments

## Features Implemented
- Document formatting provider for `.jsp` files
- Support for JSP directives (`<%@ %>`), scriptlets (`<% %>`), expressions (`<%= %>`), and declarations (`<%! %>`)
- JSP comment handling (`<%-- --%>`)
- HTML, JavaScript (in `<script>` tags), and CSS (in `<style>` tags) formatting
- Smart indentation based on code structure
- Language configuration for JSP files
- Format command available via Command Palette

## Project Structure
- `src/extension.ts` - Main extension activation and registration
- `src/jspFormatter.ts` - JSP formatting logic
- `language-configuration.json` - JSP language configuration (brackets, auto-closing pairs, etc.)
- `package.json` - Extension manifest with contributions

## Usage
1. Open a `.jsp` file
2. Use `Shift+Alt+F` or Command Palette > "Format Document"
3. Or use Command Palette > "JSP Formatter: Format JSP Document"

## Progress Tracking
- [x] Create copilot-instructions.md file
- [x] Get VS Code extension setup info
- [x] Scaffold VS Code extension project
- [x] Implement JSP formatter logic
- [x] Install dependencies and compile
- [x] Update documentation

## Development
- Run `npm run compile` to build
- Press F5 to launch Extension Development Host
- Test with sample JSP files
