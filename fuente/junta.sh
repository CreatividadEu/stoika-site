S=/home/claude/src/motor.js; cd /home/claude/obra
{ echo '/* Maqueta · motor WebGL2. Sin dependencias.'; sed -n 2,134p $S; sed -n 136p $S; cat red.js; sed -n '/^\/\* Maqueta · vitrina/,/^})();/p' $S; cat guion.js; } > motor.js; node --check motor.js && python3 /home/claude/taller/arma.py
