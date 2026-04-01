<%@page contentType="text/html"%>
<html>
    <head>
        <title>Test JSP</title>
    </head>
    <body>
        <script>
            function ouvrirPopup(type) {
                if (type === "departement") {
                    console.log("departement");
                } else if (type === "commune") {
                    console.log("commune");
                    if (true) {
                        
                    }
                } else if (type === "voie") {
                    console.log("voie");
                } else {
                    console.log("autre");
                }
            }
        </script>
    </body>
</html>
