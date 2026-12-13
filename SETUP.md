# BSIT 1A app setup

## A. Firebase (database and sign in)
1. Go to https://console.firebase.google.com and create a project (free Spark plan).
2. Project settings > Your apps > Web (</>). Register the app and copy the config values into `config.js`.
3. Authentication > Sign-in method > enable **Google**.
4. Firestore Database > Create database > production mode.
5. Firestore > Rules: paste `firestore.rules`, change `noebuat25@gmail.com` to your email, then **Publish**.
6. In `config.js`, set `OWNER_EMAIL` to the same email and update the schedule.

## B. GitHub Pages (hosting)
1. Create a public repository, for example `bsit1a`.
2. Upload all the files in this folder to it (not the folder or the zip itself).
3. Settings > Pages > Deploy from a branch > `main` / root > Save.
4. Wait a few minutes. Your link is https://YOURNAME.github.io/bsit1a/
5. Firebase > Authentication > Settings > Authorized domains > add `YOURNAME.github.io`.

## C. Install
- Android (Chrome): open the link, tap **Install app**, or menu > Add to Home screen.
- iPhone (Safari): Share > Add to Home Screen.

## D. Test before sharing
- Sign in with your account: you can post.
- On a classmate's phone: posts appear, and there is no post form.

Note: anyone with the link can read the posts, so don't post phone numbers or other private details.
