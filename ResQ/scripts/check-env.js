const { execSync } = require('child_process');

function safeExec(cmd) {
  try {
    return execSync(cmd, { encoding: 'utf8' }).toString();
  } catch (e) {
    return null;
  }
}

console.log('Checking Java and Gradle environment...');
const javaOut = safeExec('java -version 2>&1');
if (!javaOut) {
  console.error('\nJava not found in PATH. Android builds require a JDK (Adoptium/Temurin or Azul Zulu).');
  console.error('Install JDK 17 and set JAVA_HOME to the JDK install folder.');
  process.exitCode = 1;
} else {
  console.log('\njava -version output:');
  console.log(javaOut);
  const m = javaOut.match(/version "(\d+)(?:\.(\d+))?/);
  if (m) {
    const major = parseInt(m[1], 10);
    if (major >= 21) {
      console.warn('\nDetected Java major version >= 21. Gradle bundled with this project may not support Java 21.');
      console.warn('Recommended: install JDK 17 and set JAVA_HOME to point to it (or run Gradle with --org.gradle.java.home).');
      process.exitCode = 2;
    } else if (major < 11) {
      console.warn('\nDetected Java major version < 11. JDK 11+ is required.');
      process.exitCode = 2;
    } else {
      console.log('\nDetected Java version appears compatible for Android builds (11 or 17 recommended).');
    }
  }
}

const gradleOut = safeExec('.\\gradlew.bat -v');
if (gradleOut) {
  console.log('\nGradle wrapper detected:');
  console.log(gradleOut.split('\n').slice(0,6).join('\n'));
} else {
  console.warn('\nCould not run gradle wrapper. If you are on Windows, run this script from project root.');
}

console.log('\nIf you see an error "Unsupported class file major version 65", please install JDK 17 and set JAVA_HOME to the JDK 17 installation.');
console.log('See README_ANDROID.md for step-by-step instructions.');
