<%@page contentType="text/html"%>
<html>
<head>
<title>Test JSP</title>
<style>
body {
background-color: white;
}
</style>
</head>
<body>
<h1>Hello World</h1>
<%
String message = "Test";
out.println(message);
%>
<script>
function test() {
console.log("test");
}
</script>
</body>
</html>
