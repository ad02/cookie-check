# Cookie check

Opens a website like a visitor, says no to cookies, and lists what still tracks them.

Many cookie questions look right and do nothing. The only way to know is to press Reject and watch what the browser sends.

## Try it

You need Node 22.12 or newer.

    npm install
    node src/cli.mjs example.com

The answer looks like this:

    https://shop.example/
    It ignores a no

    STOP Tracking starts before the visitor answers
         Google Analytics and Meta (Facebook) received data while the question was still open.
    ok   There is a button to say no
         It says "Reject all".
    STOP Saying no doesn't stop the tracking
         Meta (Facebook) received data after the visitor said no.

`--shot picture.png` saves what the visitor saw, `--json` gives data for other programs, and `--wait 10` waits longer on a slow website.

It ends with code 1 when a website tracks without a yes, so you can also run it after every release of your own website.

## What it does

1. Opens the page in a clean browser and moves the mouse and the page a little, because many websites load their trackers only then.
2. Notes what 19 known tracking services receive before any answer.
3. Finds the button that says no, in about ten languages, also inside frames and web components. It never presses yes.
4. Opens the same page again and notes what still goes out.

## Choices, and why

| Choice | Why | What it costs |
|---|---|---|
| Loaded code and sent data are two different things | A script that waits for a yes isn't tracking yet | One more line to read |
| Google's "this visitor said no" signal is a question, not a fault | Whether it's allowed depends on the rules you follow | You have to decide |
| No clear answer is never a pass | A wrong "all fine" is the worst mistake a checker can make | Some websites need a look by a person |
| It says when a website refuses automatic visitors | I don't disguise the browser to get around it | Some websites can't be checked |

## What went wrong

I tried it on 21 well-known websites. Five refused automatic visitors. On the other 16, it was wrong about four at first:

- **It called two websites clean that were asking a question.** It didn't know the Dutch "Weiger" or "Consent and continue". I found out by comparing the verdicts with pictures. Now a cookie box with unknown buttons is reported as unclear.
- **It missed a Reject button** that said "No, thank you".
- **It accused one website wrongly.** The button said "Refuse and subscribe" in Italian. That isn't a free no, so the tool now leaves it alone.

All of these are tests now. After the fixes I checked those four again, and the verdicts matched the pictures.

## Tests

`npm test` opens 24 practice websites on your own computer, each with one common mistake. The trackers are never really contacted. I also broke the tool in five ways on purpose, and each time a test failed.

## Limits

- It sees what your country sees. Many websites ask only visitors from Europe.
- It checks one page, and only the services on its list.
- It sees that data was sent, not what the receiver does with it.
- It isn't legal advice.
