import * as vscode from 'vscode';

interface FormatOptions {
    tabSize: number;
    insertSpaces: boolean;
}

export class JSPFormatter implements vscode.DocumentFormattingEditProvider {
    
    provideDocumentFormattingEdits(
        document: vscode.TextDocument,
        options: vscode.FormattingOptions,
        token: vscode.CancellationToken
    ): vscode.TextEdit[] {
        const formatOptions: FormatOptions = {
            tabSize: options.tabSize,
            insertSpaces: options.insertSpaces
        };

        const fullRange = new vscode.Range(
            document.positionAt(0),
            document.positionAt(document.getText().length)
        );

        const formattedText = this.formatJSP(document.getText(), formatOptions);
        
        return [vscode.TextEdit.replace(fullRange, formattedText)];
    }

    private formatJSP(content: string, options: FormatOptions): string {
        const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
        let indentLevel = 0;
        const lines = content.split('\n');
        const formattedLines: string[] = [];

        for (let i = 0; i < lines.length; i++) {
            let line = lines[i].trim();
            
            if (line.length === 0) {
                formattedLines.push('');
                continue;
            }

            // Handle JSP comments <%-- --%>
            if (line.startsWith('<%--')) {
                formattedLines.push(indent.repeat(indentLevel) + line);
                if (!line.endsWith('--%>')) {
                    // Multi-line JSP comment
                    i++;
                    while (i < lines.length && !lines[i].trim().endsWith('--%>')) {
                        formattedLines.push(indent.repeat(indentLevel) + lines[i].trim());
                        i++;
                    }
                    if (i < lines.length) {
                        formattedLines.push(indent.repeat(indentLevel) + lines[i].trim());
                    }
                }
                continue;
            }

            // Handle JSP directives <%@ %>
            if (line.startsWith('<%@')) {
                formattedLines.push(indent.repeat(indentLevel) + line);
                continue;
            }

            // Handle JSP declarations <%! %>
            if (line.startsWith('<%!')) {
                formattedLines.push(indent.repeat(indentLevel) + line);
                if (!line.endsWith('%>')) {
                    indentLevel++;
                    i++;
                    while (i < lines.length && !lines[i].trim().endsWith('%>')) {
                        formattedLines.push(indent.repeat(indentLevel) + lines[i].trim());
                        i++;
                    }
                    if (i < lines.length) {
                        indentLevel--;
                        formattedLines.push(indent.repeat(indentLevel) + lines[i].trim());
                    }
                }
                continue;
            }

            // Handle JSP scriptlets <% %>
            if (line.startsWith('<%') && !line.startsWith('<%=')) {
                formattedLines.push(indent.repeat(indentLevel) + line);
                if (!line.endsWith('%>')) {
                    indentLevel++;
                    i++;
                    while (i < lines.length && !lines[i].trim().endsWith('%>')) {
                        const scriptletLine = lines[i].trim();
                        indentLevel = this.formatBraceScopedLine(
                            scriptletLine,
                            indentLevel,
                            indent,
                            formattedLines
                        );
                        i++;
                    }
                    if (i < lines.length) {
                        const closingLine = lines[i].trim();
                        if (closingLine.startsWith('}')) {
                            indentLevel = Math.max(0, indentLevel - 1);
                        }
                        indentLevel = Math.max(0, indentLevel - 1);
                        formattedLines.push(indent.repeat(indentLevel) + closingLine);
                    }
                }
                continue;
            }

            // Handle JSP expressions <%= %>
            if (line.startsWith('<%=')) {
                formattedLines.push(indent.repeat(indentLevel) + line);
                continue;
            }

            // Handle HTML/XML comments
            if (line.startsWith('<!--')) {
                formattedLines.push(indent.repeat(indentLevel) + line);
                if (!line.endsWith('-->')) {
                    i++;
                    while (i < lines.length && !lines[i].trim().endsWith('-->')) {
                        formattedLines.push(indent.repeat(indentLevel) + lines[i].trim());
                        i++;
                    }
                    if (i < lines.length) {
                        formattedLines.push(indent.repeat(indentLevel) + lines[i].trim());
                    }
                }
                continue;
            }

            // Handle <script> tags (JavaScript)
            if (line.match(/<script[^>]*>/i)) {
                formattedLines.push(indent.repeat(indentLevel) + line);
                if (!line.match(/<\/script>/i)) {
                    indentLevel++;
                    i++;
                    while (i < lines.length && !lines[i].trim().match(/<\/script>/i)) {
                        const scriptLine = lines[i].trim();
                        indentLevel = this.formatBraceScopedLine(
                            scriptLine,
                            indentLevel,
                            indent,
                            formattedLines
                        );
                        i++;
                    }
                    if (i < lines.length) {
                        indentLevel = Math.max(0, indentLevel - 1);
                        formattedLines.push(indent.repeat(indentLevel) + lines[i].trim());
                    }
                }
                continue;
            }

            // Handle <style> tags (CSS)
            if (line.match(/<style[^>]*>/i)) {
                formattedLines.push(indent.repeat(indentLevel) + line);
                if (!line.match(/<\/style>/i)) {
                    indentLevel++;
                    i++;
                    while (i < lines.length && !lines[i].trim().match(/<\/style>/i)) {
                        const styleLine = lines[i].trim();
                        indentLevel = this.formatBraceScopedLine(
                            styleLine,
                            indentLevel,
                            indent,
                            formattedLines
                        );
                        i++;
                    }
                    if (i < lines.length) {
                        indentLevel = Math.max(0, indentLevel - 1);
                        formattedLines.push(indent.repeat(indentLevel) + lines[i].trim());
                    }
                }
                continue;
            }

            // Handle closing tags
            if (line.startsWith('</')) {
                indentLevel = Math.max(0, indentLevel - 1);
                formattedLines.push(indent.repeat(Math.max(0, indentLevel)) + line);
                continue;
            }

            // Handle self-closing tags
            if (line.endsWith('/>') || line.match(/^<(img|br|hr|input|meta|link)[^>]*>/i)) {
                formattedLines.push(indent.repeat(indentLevel) + line);
                continue;
            }

            // Handle opening tags
            if (line.startsWith('<') && !line.startsWith('</')) {
                const tagMatch = line.match(/<(\w+)[^>]*>/);
                if (tagMatch) {
                    formattedLines.push(indent.repeat(indentLevel) + line);
                    // Check if tag is closed on the same line
                    const closingTag = `</${tagMatch[1]}>`;
                    if (!line.includes(closingTag)) {
                        indentLevel++;
                    }
                    continue;
                }
            }

            // Default: add the line with current indentation
            formattedLines.push(indent.repeat(indentLevel) + line);
        }

        return formattedLines.join('\n');
    }

    private formatBraceScopedLine(
        line: string,
        indentLevel: number,
        indent: string,
        formattedLines: string[]
    ): number {
        const leadingClosingBraces = line.match(/^}+/)?.[0].length ?? 0;
        let nextIndentLevel = Math.max(0, indentLevel - leadingClosingBraces);

        formattedLines.push(indent.repeat(nextIndentLevel) + line);

        if (line.endsWith('{')) {
            nextIndentLevel++;
        }

        return nextIndentLevel;
    }
}
