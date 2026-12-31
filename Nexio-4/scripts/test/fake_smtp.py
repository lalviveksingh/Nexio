"""Minimal local SMTP sink for testing (127.0.0.1 only). Writes each message and its envelope to a file.
AUTH PLAIN is accepted unless the password is "wrong"."""
import base64, socket, sys, threading

PORT = int(sys.argv[1]); OUT = sys.argv[2]

def handle(conn):
    f = conn.makefile("rwb")
    def send(line):
        f.write((line + "\r\n").encode()); f.flush()
    send("220 localhost test SMTP")
    data_mode = False; buf = []; envelope = []
    while True:
        line = f.readline()
        if not line:
            break
        text = line.decode(errors="replace").rstrip("\r\n")
        if data_mode:
            if text == ".":
                data_mode = False
                with open(OUT, "a", encoding="utf-8") as o:
                    o.write("\n".join(envelope + buf) + "\n=====END=====\n")
                buf = []; envelope = []
                send("250 OK queued")
            else:
                buf.append(text)
            continue
        cmd = text.upper()
        if cmd.startswith("EHLO"):
            f.write(b"250-localhost\r\n250-AUTH PLAIN LOGIN\r\n250 OK\r\n"); f.flush()
        elif cmd.startswith("HELO"):
            send("250 OK")
        elif cmd.startswith("AUTH PLAIN"):
            ok = not base64.b64decode(text.split()[-1]).endswith(b"\0wrong")
            send("235 Authentication successful" if ok else "535 Authentication failed")
        elif cmd.startswith("AUTH LOGIN"):
            send("334 VXNlcm5hbWU6"); f.readline(); send("334 UGFzc3dvcmQ6"); f.readline(); send("235 Authentication successful")
        elif cmd.startswith("MAIL") or cmd.startswith("RCPT"):
            envelope.append("ENVELOPE " + text); send("250 OK")
        elif cmd.startswith("RSET") or cmd.startswith("NOOP"):
            send("250 OK")
        elif cmd.startswith("DATA"):
            data_mode = True; send("354 End data with <CR><LF>.<CR><LF>")
        elif cmd.startswith("QUIT"):
            send("221 Bye"); break
        else:
            send("250 OK")
    conn.close()

s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
s.bind(("127.0.0.1", PORT)); s.listen(5)
print("listening", PORT, flush=True)
while True:
    c, _ = s.accept()
    threading.Thread(target=handle, args=(c,), daemon=True).start()
