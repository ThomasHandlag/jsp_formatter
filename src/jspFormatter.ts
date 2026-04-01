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
                        let javaLine = lines[i].trim();
                        
                        // Check if this is a } else if/} else/} catch pattern
                        const isElsePattern = /^\}\s*(else\s*if|else|catch)\b/.test(javaLine);
                        
                        if (javaLine.startsWith('}')) {
                            indentLevel--;
                            formattedLines.push(indent.repeat(Math.max(0, indentLevel)) + javaLine);
                            if (isElsePattern && javaLine.endsWith('{')) {
                                indentLevel++;
                            }
                        } else if (javaLine.endsWith('{')) {
                            formattedLines.push(indent.repeat(indentLevel) + javaLine);
                            indentLevel++;
                        } else {
                            formattedLines.push(indent.repeat(indentLevel) + javaLine);
                        }
                        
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
                        let scriptletLine = lines[i].trim();
                        
                        // Check if this is a } else if/} else/} catch pattern
                        const isElsePattern = /^\}\s*(else\s*if|else|catch)\b/.test(scriptletLine);
                        
                        if (scriptletLine.startsWith('}')) {
                            indentLevel--;
                            formattedLines.push(indent.repeat(Math.max(0, indentLevel)) + scriptletLine);
                            if (isElsePattern && scriptletLine.endsWith('{')) {
                                indentLevel++;
                            }
                        } else if (scriptletLine.endsWith('{')) {
                            formattedLines.push(indent.repeat(indentLevel) + scriptletLine);
                            indentLevel++;
                        } else {
                            formattedLines.push(indent.repeat(indentLevel) + scriptletLine);
                        }
                        
                        i++;
                    }
                    if (i < lines.length) {
                        indentLevel--;
                        formattedLines.push(indent.repeat(indentLevel) + lines[i].trim());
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
                        let scriptLine = lines[i].trim();
                        
                        // Check if this is a } else if/} else/} catch pattern
                        const isElsePattern = /^\}\s*(else\s*if|else|catch)\b/.test(scriptLine);
                        
                        if (scriptLine.startsWith('}')) {
                            indentLevel--;
                            formattedLines.push(indent.repeat(Math.max(0, indentLevel)) + scriptLine);
                            // For } else if/else/catch, don't double-decrement
                            if (isElsePattern && scriptLine.endsWith('{')) {
                                indentLevel++;
                            }
                        } else if (scriptLine.endsWith('{')) {
                            formattedLines.push(indent.repeat(indentLevel) + scriptLine);
                            indentLevel++;
                        } else {
                            formattedLines.push(indent.repeat(indentLevel) + scriptLine);
                        }
                        
                        i++;
                    }
                    if (i < lines.length) {
                        indentLevel--;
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
                        if (styleLine.endsWith('{')) {
                            formattedLines.push(indent.repeat(indentLevel) + styleLine);
                            indentLevel++;
                        } else if (styleLine.startsWith('}')) {
                            indentLevel--;
                            formattedLines.push(indent.repeat(indentLevel) + styleLine);
                        } else {
                            formattedLines.push(indent.repeat(indentLevel) + styleLine);
                        }
                        i++;
                    }
                    if (i < lines.length) {
                        indentLevel--;
                        formattedLines.push(indent.repeat(indentLevel) + lines[i].trim());
                    }
                }
                continue;
            }

            // Handle closing tags
            if (line.startsWith('</')) {
                indentLevel--;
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
}
