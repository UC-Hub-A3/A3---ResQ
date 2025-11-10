Solução de problemas de build do Android

Problema: "A build do Gradle falha ao executar `npx expo run:android`.

Causa: Seu JDK do sistema é o Java 21 (versão principal 65) ou outra versão não compatível com o Gradle/Groovy usado neste projeto.
O Gradle/Groovy deste projeto requer o Java 11 ou o Java 17 (recomendado).

Etapas para corrigir (Windows PowerShell):

1) Instalar o JDK 17
- Baixe pelo Adoptium (Temurin): https://adoptium.net/
- Ou use Azul Zulu/Corretto. Instale o pacote Windows x64 JDK 17.

2) Definir JAVA_HOME (temporariamente, para a sessão atual do PowerShell):

```powershell
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-17.0.8.7-hotspot'
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
java -version
```

3) Limpar o cache do Gradle e gerar novamente a build:

```powershell
cd android
.\gradlew.bat clean
cd ..
npx expo run:android
```

4) (Opcional) Definir JAVA_HOME permanentemente:

```powershell
setx JAVA_HOME "C:\Program Files\Eclipse Adoptium\jdk-17.0.8.7-hotspot" -m
```

Observações:
- Se preferir não alterar o JDK do sistema, você pode configurar o Gradle para usar um JDK diferente definindo `org.gradle.java.home` em `android/gradle.properties` (apontando para a pasta do seu JDK 17). Exemplo:
  org.gradle.java.home=C:\\Program Files\\Eclipse Adoptium\\jdk-17.0.8.7-hotspot

- Após alterar o JAVA_HOME, reinicie o terminal/IDE para que as novas variáveis de ambiente entrem em vigor.
