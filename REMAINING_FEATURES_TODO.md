# Remaining Features & Enhancements TODO

**Last Updated:** December 9, 2025  
**Purpose:** Track optional features and enhancements not yet implemented  
**Status:** Phase 6 is 85% complete - Core functionality works, these are nice-to-have additions

---

## 📊 OVERVIEW

**Current Status:**
- ✅ Phase 0-6: Core features 100% functional
- ⚠️ Phase 6: Missing 2 optional enhancements (15%)
- 🔜 Phase 7-10: To be implemented

---

## ⚠️ PHASE 6: OPTIONAL ENHANCEMENTS

### 1. Digital Signature Pad Implementation

**Priority:** Medium  
**Estimated Time:** 2-3 hours  
**Status:** ❌ Not Implemented

#### What's Needed:

**A. Install Signature Pad Library**
```bash
cd frontend
npm install react-signature-canvas
```

**B. Create Signature Component**
**File:** `frontend/src/components/SignaturePad.jsx`
```jsx
import React, { useRef } from 'react';
import SignatureCanvas from 'react-signature-canvas';

const SignaturePad = ({ onSave, onClear }) => {
  const sigPad = useRef(null);

  const clear = () => {
    sigPad.current.clear();
    if (onClear) onClear();
  };

  const save = () => {
    if (sigPad.current.isEmpty()) {
      alert('Please provide a signature');
      return;
    }
    const dataURL = sigPad.current.toDataURL();
    if (onSave) onSave(dataURL);
  };

  return (
    <div className="signature-pad-container">
      <SignatureCanvas
        ref={sigPad}
        canvasProps={{
          width: 500,
          height: 200,
          className: 'signature-canvas'
        }}
      />
      <div className="signature-actions">
        <button onClick={clear}>Clear</button>
        <button onClick={save}>Save Signature</button>
      </div>
    </div>
  );
};

export default SignaturePad;
```

**C. Add to Student Logbook Page**
**File:** `frontend/src/pages/Student/LogbookPage.jsx`

Add signature field to logbook entry creation:
```jsx
import SignaturePad from '../../components/SignaturePad';

// In the create entry modal:
<div className="modal-section">
  <label>Your Signature *</label>
  <SignaturePad 
    onSave={(signature) => setFormData({...formData, student_signature: signature})}
  />
</div>
```

**D. Add to Supervisor Logbook Review**
**File:** `frontend/src/pages/Supervisor/LogbookReview.jsx`

Add signature field to verification modal:
```jsx
<div className="modal-section">
  <label>Supervisor Signature *</label>
  <SignaturePad 
    onSave={(signature) => setVerificationData({...verificationData, supervisor_signature: signature})}
  />
</div>
```

**E. Update Database Schema**
Verify these columns exist in `meetings` table:
- `student_signature` (TEXT) - Base64 encoded image
- `supervisor_signature` (TEXT) - Base64 encoded image

**F. Display Signatures**
Show signatures on verified entries:
```jsx
{entry.student_signature && (
  <div className="signature-display">
    <label>Student Signature:</label>
    <img src={entry.student_signature} alt="Student Signature" />
  </div>
)}

{entry.supervisor_signature && (
  <div className="signature-display">
    <label>Supervisor Signature:</label>
    <img src={entry.supervisor_signature} alt="Supervisor Signature" />
  </div>
)}
```

**Testing Checklist:**
- [ ] Student can sign logbook entry
- [ ] Signature is saved as base64 image
- [ ] Supervisor can sign verification
- [ ] Both signatures display correctly
- [ ] Clear button works
- [ ] Validation prevents empty signatures

---

### 2. GitHub Integration for Commit Tracking

**Priority:** Low  
**Estimated Time:** 4-5 hours  
**Status:** ❌ Not Implemented

#### What's Needed:

**A. Install GitHub API Library**
```bash
cd frontend
npm install @octokit/rest
```

**B. Create GitHub Service**
**File:** `frontend/src/services/githubService.js`
```javascript
import { Octokit } from '@octokit/rest';

const githubService = {
  // Initialize Octokit with personal access token
  getOctokit: (token) => {
    return new Octokit({ auth: token });
  },

  // Get recent commits from repository
  getRecentCommits: async (owner, repo, token, since) => {
    try {
      const octokit = githubService.getOctokit(token);
      const response = await octokit.repos.listCommits({
        owner,
        repo,
        since: since || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
      });
      return response.data;
    } catch (error) {
      console.error('GitHub API error:', error);
      throw error;
    }
  },

  // Get commit statistics
  getCommitStats: async (owner, repo, token) => {
    try {
      const octokit = githubService.getOctokit(token);
      const response = await octokit.repos.getCommitActivityStats({
        owner,
        repo
      });
      return response.data;
    } catch (error) {
      console.error('GitHub stats error:', error);
      throw error;
    }
  },

  // Get repository info
  getRepoInfo: async (owner, repo, token) => {
    try {
      const octokit = githubService.getOctokit(token);
      const response = await octokit.repos.get({
        owner,
        repo
      });
      return response.data;
    } catch (error) {
      console.error('GitHub repo error:', error);
      throw error;
    }
  }
};

export default githubService;
```

**C. Add GitHub Settings to Group**

Update `student_groups` table to include:
- `github_repo_url` (VARCHAR) - Full GitHub repository URL
- `github_owner` (VARCHAR) - Repository owner username
- `github_repo_name` (VARCHAR) - Repository name
- `github_access_token` (TEXT) - Encrypted personal access token

**D. Create GitHub Settings Page**
**File:** `frontend/src/pages/Student/GitHubSettings.jsx`

Allow students to link their GitHub repository:
```jsx
const GitHubSettings = () => {
  const [repoUrl, setRepoUrl] = useState('');
  const [accessToken, setAccessToken] = useState('');

  const handleSave = async () => {
    // Parse GitHub URL to extract owner and repo
    const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    if (!match) {
      alert('Invalid GitHub URL');
      return;
    }

    const [, owner, repo] = match;

    // Save to database
    await fetch('/api/students/github-settings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        github_repo_url: repoUrl,
        github_owner: owner,
        github_repo_name: repo.replace('.git', ''),
        github_access_token: accessToken
      })
    });
  };

  return (
    <div className="github-settings">
      <h2>GitHub Integration</h2>
      <input
        type="text"
        placeholder="https://github.com/username/repo"
        value={repoUrl}
        onChange={(e) => setRepoUrl(e.target.value)}
      />
      <input
        type="password"
        placeholder="Personal Access Token"
        value={accessToken}
        onChange={(e) => setAccessToken(e.target.value)}
      />
      <button onClick={handleSave}>Save Settings</button>
    </div>
  );
};
```

**E. Add Commit Display to Progress Page**
**File:** `frontend/src/pages/Student/StudentProgress.jsx`

Add a new tab or section for GitHub activity:
```jsx
import githubService from '../../services/githubService';

const [commits, setCommits] = useState([]);

useEffect(() => {
  const fetchCommits = async () => {
    const group = await fetch('/api/students/my-group');
    const { github_owner, github_repo_name, github_access_token } = group.data;

    if (github_owner && github_repo_name && github_access_token) {
      const recentCommits = await githubService.getRecentCommits(
        github_owner,
        github_repo_name,
        github_access_token
      );
      setCommits(recentCommits);
    }
  };

  fetchCommits();
}, []);

// Display commits
<div className="github-activity">
  <h3>Recent Commits</h3>
  {commits.map(commit => (
    <div key={commit.sha} className="commit-card">
      <div className="commit-message">{commit.commit.message}</div>
      <div className="commit-author">{commit.commit.author.name}</div>
      <div className="commit-date">{new Date(commit.commit.author.date).toLocaleDateString()}</div>
      <a href={commit.html_url} target="_blank">View on GitHub</a>
    </div>
  ))}
</div>
```

**F. Backend API Endpoints**

Add to `backend/routes/student_routes.py`:
```python
@bp.route('/github-settings', methods=['POST'])
def save_github_settings():
    """Save GitHub repository settings for student's group"""
    data = request.get_json()
    user_id = get_jwt_identity()
    
    student = Student.query.filter_by(user_id=user_id).first()
    group = Group.query.get(student.group_id)
    
    group.github_repo_url = data['github_repo_url']
    group.github_owner = data['github_owner']
    group.github_repo_name = data['github_repo_name']
    # Encrypt token before saving
    group.github_access_token = encrypt_token(data['github_access_token'])
    
    db.session.commit()
    return jsonify({'success': True})

@bp.route('/my-group', methods=['GET'])
def get_my_group():
    """Get student's group with GitHub settings"""
    user_id = get_jwt_identity()
    student = Student.query.filter_by(user_id=user_id).first()
    group = Group.query.get(student.group_id)
    
    return jsonify({
        'success': True,
        'group': {
            'group_id': group.group_id,
            'github_owner': group.github_owner,
            'github_repo_name': group.github_repo_name,
            'github_access_token': decrypt_token(group.github_access_token)
        }
    })
```

**Testing Checklist:**
- [ ] Students can link GitHub repository
- [ ] Access token is encrypted in database
- [ ] Recent commits are fetched and displayed
- [ ] Commit details show correctly
- [ ] Links to GitHub work
- [ ] Error handling for invalid tokens
- [ ] Rate limiting handled gracefully

---

## 🔜 FUTURE PHASES TO IMPLEMENT

### Phase 7: Milestones (Already Complete!)
✅ Milestone functionality was implemented as part of Phase 6

### Phase 8: Defense Evaluations
**Status:** ❌ Not Started  
**Priority:** High  
**Estimated Time:** 1 week

**Pages to Connect:**
- Defense Evaluation (Panel)
- Evaluations List (Panel)

**Features:**
- Panel members evaluate defense presentations
- Scoring rubrics for defense
- Average score calculation
- Pass/Fail determination

### Phase 9: Final Grading
**Status:** ❌ Not Started  
**Priority:** Critical  
**Estimated Time:** 1 week

**Pages to Connect:**
- Grade Management (Coordinator)

**Features:**
- Calculate weighted final grades
- Assign letter grades
- Finalize and lock grades
- Generate grade reports

### Phase 10: Dashboards
**Status:** ❌ Not Started  
**Priority:** Medium  
**Estimated Time:** 1-2 weeks

**Pages to Connect:**
- Student Dashboard
- Supervisor Dashboard
- Coordinator Dashboard
- Panel Dashboard

**Features:**
- Real-time statistics
- Recent activity feeds
- Pending actions
- Quick links
- Charts and graphs

---

## 📝 NOTES

### Why These Features Are Optional:

**Signature Pad:**
- Core logbook functionality works without it
- Adds authenticity but not required for workflow
- Can be added later without breaking existing features

**GitHub Integration:**
- Progress tracking works independently
- GitHub is a bonus feature for tech-savvy teams
- Not all projects may use GitHub
- Can be added as enhancement later

### Implementation Priority:

1. **High Priority:** Phase 8 (Defense Evaluations) - Critical for graduation
2. **High Priority:** Phase 9 (Final Grading) - Critical for graduation
3. **Medium Priority:** Phase 10 (Dashboards) - Improves UX
4. **Low Priority:** Signature Pad - Nice-to-have
5. **Low Priority:** GitHub Integration - Nice-to-have

---

## ✅ COMPLETION TRACKING

**Phase 6 Status:**
- [x] Logbook System - 100%
- [x] Progress Reports - 100%
- [x] Milestones - 100%
- [ ] Signature Pad - 0%
- [ ] GitHub Integration - 0%

**Overall Phase 6:** 85% Complete (Core: 100%, Enhancements: 0%)

---

**Next Steps:**
1. Decide if signature pad and GitHub are required
2. If yes, implement using guides above
3. If no, mark Phase 6 as complete and move to Phase 8
4. Continue with remaining phases (8, 9, 10)

---

**Last Updated:** December 9, 2025  
**Maintained By:** Development Team
