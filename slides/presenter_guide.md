# Group 7 Presentation Guide

Title: Which transaction patterns merit operational investigation? (Option 10)

Target length: 5 to 7 minutes plus questions. Planned speaking time: about 6 minutes 50 seconds. Each presenter should rehearse the script in their own words.

| Slide | Presenter | Seconds |
|---|---|---|
| 1. Title and team | Moses Ogenrwot (Project lead) | 15 |
| 2. The decision, and our short answer | Moses Ogenrwot (Project lead) | 45 |
| 3. Two data files, joined with SQL and checked | Sylvia Kaguuku (Data engineer) | 35 |
| 4. Data quality: nothing removed, one bug caught | Sylvia Kaguuku (Data engineer) | 35 |
| 5. Which patterns sit above the 3.5% average? | Susan Wanjiru (Analyst) | 50 |
| 6. How sure are we, and what we got wrong | Susan Wanjiru (Analyst) | 40 |
| 7. How we tested: baseline vs model, on later days | Rachel Momita (Modelling and evaluation lead) | 40 |
| 8. Results: the model finds fraud in 65% of reviewed items | Rachel Momita (Modelling and evaluation lead) | 55 |
| 9. The answer: patterns that merit investigation | Moses Ogenrwot (Project lead) | 60 |
| 10. Recommendations, proof and who answers what | Moses Ogenrwot (Project lead) | 35 |

## Speaker scripts

### Slide 1: Title and team
Presenter: Moses Ogenrwot, Project lead (about 15 seconds)

Good morning. We are Group 7. The question we were asked is: which transaction patterns merit operational investigation? Over the next six minutes the four of us will each cover one part of the answer, starting with the short answer and then showing the evidence behind it.

### Slide 2: The decision, and our short answer
Presenter: Moses Ogenrwot, Project lead (about 45 seconds)

A payments team can only check a small number of transactions each day, so the real decision is which ones to look at first. We studied 590,540 card payments over 182 days. About 3.5 in every 100 were fraud. Our short answer is: investigate the transactions that our model ranks highest each day, and watch for these patterns behind them: product C, mobile and Android devices, cards with no earlier history, very small or very large amounts, and certain hours of the day. If the team checks just the top 2 in every 100 transactions, 65 of every 100 checked turn out to be fraud. Random checking finds about 4.

### Slide 3: Two data files, joined with SQL and checked
Presenter: Sylvia Kaguuku, Data engineer (about 35 seconds)

I brought two files together: the transactions, and the device information. Both share a TransactionID. I loaded them into a database and joined them with SQL, then checked every count. There are 590,540 transactions and 144,233 device records. None of the device records were left without a matching transaction, and the join lost no rows. Only about one in four transactions has a device record, and that turns out to matter a lot.

### Slide 4: Data quality: nothing removed, one bug caught
Presenter: Sylvia Kaguuku, Data engineer (about 35 seconds)

Next I audited quality. There are no duplicate transaction IDs, no zero or negative amounts, and no orphan records, so we did not need to remove any rows. Missing values are real information in this data, so we kept them rather than filling them in. One catch: the field M4 holds the labels M0, M1 and M2, not true and false like the other flags. A blanket rule would have silently emptied it, so we fixed it. In total there are ten cleaning rules and none of them looks at the fraud label.

### Slide 5: Which patterns sit above the 3.5% average?
Presenter: Susan Wanjiru, Analyst (about 50 seconds)

Now, what does fraud actually look like? The average fraud rate is 3.5 percent. These patterns sit well above it. Among people with device records, Huawei devices run at nearly 20 percent and other Android devices at 14 percent. Credit cards on product C are at almost 17 percent. Product C overall is nearly 12 percent. Hour 7 of the daily cycle is above 10 percent. Transactions with a device record are at 7.9 percent, and card holders with no earlier history are also near 8 percent. Even the very smallest transactions are above 5 percent. In the report, each of these comes with a confidence interval.

### Slide 6: How sure are we, and what we got wrong
Presenter: Susan Wanjiru, Analyst (about 40 seconds)

We started with three beliefs and the data showed all three were wrong. Fraud does not simply rise with amount: both the smallest and the largest amounts are riskier than the middle. Having a device record makes a payment riskier, not neutral. And the fraud rate changed over time, from 2.5 percent in the first month to 3.8 percent after. We also found two things not to chase: a mismatched email domain is actually safer, at 2.9 percent against 9.3 for matching domains, and checking the biggest amounts first finds fraud only 4.9 percent of the time. We measured our uncertainty by resampling whole days, which made our intervals 3.5 times wider than the naive ones. Everything here is an association, not a cause.

### Slide 7: How we tested: baseline vs model, on later days
Presenter: Rachel Momita, Modelling and evaluation lead (about 40 seconds)

To find out which ordering of transactions works best, we compared a simple baseline that looks up the past fraud rate for a type of transaction, against a gradient boosting model. Fraud changed over time, so we trained on the early days and tested on later days the model had never seen, with one-week gaps in between, like real life. We judged each method by what happens when the team can only review the top 2 in every 100 transactions each day. We also made sure no information from the future leaked in: no transaction ID, no raw time, and no card identifier.

### Slide 8: Results: the model finds fraud in 65% of reviewed items
Presenter: Rachel Momita, Modelling and evaluation lead (about 55 seconds)

Here are the results on the later test days, reviewing the top 2 percent of each day. Random checking finds fraud 3.6 percent of the time. Checking the biggest amounts first finds 4.9 percent. The simple baseline finds 19.8 percent, and our model finds 65.1 percent. This held up across five rolling time windows, where the model was between 62.9 and 75.4 percent and the baseline between 17 and 21.5. A random split would have overstated results, so we avoided it. Two honest warnings. The model leans on masked fields called C and D, and without them it drops a lot. And the model misses a lot of fraud on product W and on payments with no device record, which together are about 63 percent of missed fraud.

### Slide 9: The answer: patterns that merit investigation
Presenter: Moses Ogenrwot, Project lead (about 60 seconds)

So here is our answer to the decision question. These five patterns merit operational investigation, in the order we would put them to the team. First, product C, especially credit cards, at nearly 17 percent. Second, mobile and Android devices where a device record exists. Third, payments where the card has no earlier history, near 8 percent against about 2.5 for cards with history. Fourth, very small and very large amounts, but not the biggest first as a rule. And fifth, low-volume hours of the daily cycle. Do not chase email mismatches or the largest amount alone. And we must be honest about the blind spot: product W and payments with no device record produce most of the fraud we miss, so they need their own review lane. All of this is association, so a trial is needed before rollout.

### Slide 10: Recommendations, proof and who answers what
Presenter: Moses Ogenrwot, Project lead (about 35 seconds)

To finish. We recommend: one, a daily review quota with the model ordering the queue; two, ordering by expected loss if the goal is money protected, with about 15 percent capacity best at a review cost of 5; three, a special lane for product W and no-device-record payments; four, checking that the masked C and D fields really exist at decision time; and five, always testing on later days. We would prove it first in a randomized trial with human review only. We would then monitor it every week. We are happy to take questions. Sylvia can answer on data and SQL, Susan on the patterns and uncertainty, Rachel on the models and tests, and I can answer on ethics, the trial and the recommendations.

## Likely questions and where to find the answer
- How was the join checked? Sylvia: notebook 01, section 3 and the join-validation table.
- Why were no rows removed? Sylvia: `docs/cleaning_decisions_log.md`.
- What does a bootstrap interval mean, and why resample days? Susan: notebook 02, section 4.
- Why is the fraud rate different in the first 30 days? Susan: Figure 2 in the report; the cause is not known from these data.
- Why use precision at a fixed capacity? Rachel: report Section 8; fraud is 3.5% of payments, so accuracy is misleading.
- What if C and D are not available? Rachel: report Section 8.1; PR-AUC falls to 0.29 and our history features recover only 8%.
- Is any of this causal? Moses: no, all patterns are associations; the A/B protocol is how causal effect would be tested.
- How would the experiment work? Moses: `docs/ab_test_protocol.md`.
