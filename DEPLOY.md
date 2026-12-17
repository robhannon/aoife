# Deploying

Works on any cloud that rents you a Linux server. About 10 minutes.

## 1. Make the server

- Create an **Ubuntu 24.04** server. The smallest size (1 vCPU, 1GB) is enough.
- In its firewall / security group, allow inbound ports **22, 80 and 443**.
- Note its public IP address.

## 2. Pick the web address

You need an HTTPS address. Either:
- **Your own domain:** add an `A` record, for example `travels.yourdomain.com` pointing at the server IP.
- **No domain:** use the IP written with dashes plus `.sslip.io`. For `203.0.113.5` that is `203-0-113-5.sslip.io`. It points at the IP automatically.

## 3. Put the settings on the server

On your laptop, `deploy/server.env` is already filled in (it is not in git). Open it and set `DOMAIN` to your address from step 2.

Copy it to the server, then log in:

```sh
ssh ubuntu@SERVER_IP 'git clone https://github.com/robhannon/aoife.git'
scp deploy/server.env ubuntu@SERVER_IP:aoife/deploy/server.env
ssh ubuntu@SERVER_IP
```

(Use the login name your provider gives you. It is not always `ubuntu`.)

## 4. Start it

```sh
cd aoife
sudo ./deploy/setup.sh
```

This installs Docker, builds the app, starts it, and gets an HTTPS certificate on its own. Open `https://YOUR_ADDRESS`, click "Yes, I'm Aoife", and check the code email arrives.

## Updating later

```sh
ssh ubuntu@SERVER_IP
cd aoife && ./deploy/update.sh
```

Uploads and edits are kept in a Docker volume called `aoife_data`, so updates do not wipe them. Text and screens in `content/content.json` and photos in `photos/` come from git, so merge to `main` first.

## If something is wrong

- `docker compose --env-file deploy/server.env logs app` shows the app log.
- No certificate: check ports 80 and 443 are open and the address points at the server.
- No email: check `SMTP_URL` and `MAIL_FROM` in `deploy/server.env`.

## Backups

Copy the data volume off the server now and then:

```sh
docker run --rm -v aoife_data:/data -v "$PWD":/out alpine tar czf /out/travels-data.tgz -C /data .
```
