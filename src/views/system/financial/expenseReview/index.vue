<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="科目名称" prop="subjectId">
        <el-input
          v-model="queryParams.subjectName"
          placeholder="请输入科目名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="项目名称" prop="projectId">
        <el-input
          v-model="queryParams.projectName"
          placeholder="请输入项目名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-check"
          size="mini"
          @click="batchPass"
        >批量通过</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-close"
          size="mini"
          @click="batchRejection"
        >批量驳回</el-button>
      </el-col>
<!--      <el-col :span="1.5">-->
<!--        <el-button-->
<!--          type="primary"-->
<!--          plain-->
<!--          icon="el-icon-finished"-->
<!--          size="mini"-->
<!--          @click="batchCompletion"-->
<!--          v-hasPermi="['purchase:order:wc']"-->
<!--        >采购完成</el-button>-->
<!--      </el-col>-->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
<!--    <el-row :gutter="10" class="mb8">-->
<!--      <el-col :span="1.5">-->
<!--        <el-button-->
<!--          type="primary"-->
<!--          plain-->
<!--          icon="el-icon-plus"-->
<!--          size="mini"-->
<!--          @click="handleAdd"-->

<!--        >新增</el-button>-->
<!--      </el-col>-->

<!--      <el-col :span="1.5">-->
<!--        <el-button-->
<!--          type="primary"-->
<!--          plain-->
<!--          icon="el-icon-download"-->
<!--          size="mini"-->
<!--          @click="handleExport"-->

<!--        >导出</el-button>-->
<!--      </el-col>-->
<!--      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>-->
<!--    </el-row>-->

    <el-table v-loading="loading" border :data="expenseList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="年月" align="center" prop="expenseMonth" />
      <el-table-column label="摘要" align="center" prop="expenseAbstract" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.expenseAbstract }}</a>
        </template>
      </el-table-column>
      <el-table-column label="部门" align="center" prop="deptName" />
      <el-table-column label="项目" align="center" prop="projectName" />
      <el-table-column label="一级科目" align="center" prop="subjectName1" />
      <el-table-column label="二级科目" align="center" prop="subjectName2" />
      <el-table-column label="三级科目" align="center" prop="subjectName3" width="120">
      </el-table-column>

      <el-table-column label="供应单位" align="center" prop="customerName" />
      <el-table-column label="报销金额" align="center" prop="expenseMoney" width="120"/>
      <el-table-column label="填报时间" align="center" prop="fillTime" width="120">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.fillTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="财务审批日期" align="center" prop="auditTime" width="120">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.auditTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="出纳付款日期" align="center" prop="expenseTime" width="120">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.expenseTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="付款方式" align="center" prop="payType" />
      <el-table-column label="报销人" align="center" prop="nickName" />
<!--      <el-table-column label="状态" align="center" prop="status" />-->
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="费用状态" align="center" prop="expenseStatus" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_expense_status" :value="scope.row.expenseStatus"/>
        </template>
      </el-table-column>
<!--      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">-->
<!--        <template slot-scope="scope">-->
<!--          <el-button-->
<!--            size="mini"-->
<!--            type="text"-->
<!--            icon="el-icon-edit"-->
<!--            @click="handleUpdate(scope.row)"-->
<!--            v-hasPermi="['ccgoy:expense:edit']"-->
<!--          >修改</el-button>-->
<!--          <el-button-->
<!--            size="mini"-->
<!--            type="text"-->
<!--            icon="el-icon-delete"-->
<!--            @click="handleDelete(scope.row)"-->
<!--            v-hasPermi="['ccgoy:expense:remove']"-->
<!--          >删除</el-button>-->
<!--        </template>-->
<!--      </el-table-column>-->
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改财务费用数据对话框 -->
    <el-dialog center :title="title" :visible.sync="open"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button type="primary"   size="mini" icon="el-icon-check"   @click="batchPassOne"  >通过</el-button>
          <el-button type="primary"   size="mini" icon="el-icon-close"  @click="batchRejectionOne"  >驳回</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="8">
            <el-form-item label="报销人员" prop="expenseUserId" label-width="120px">
              <el-select v-model="form.expenseUserId"  placeholder="请选择报销人员" style="width: 220px"   disabled >
                <el-option
                  v-for="item in expenseUserIdList"
                  :label="item.nickName"
                  :key="item.id"
                  :value="item.id"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="所属部门" prop="deptId" label-width="120px">
              <el-cascader v-model="form.deptId"    disabled
                           style="width: 220px"
                           placeholder="请选择所属部门"
                           :options="deptList"
                           :show-all-levels="false"
                           :props="{value: 'id' , label: 'deptName'}"
                           filterable clearable></el-cascader>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="财务科目" prop="subjectId" label-width="120px">
              <el-cascader v-model="form.subjectId"    disabled
                           style="width: 220px"
                           placeholder="请选择财务科目"
                           :options="subjectIdList"
                           :show-all-levels="false"
                           :props="{value: 'id' , label: 'subjectName'}"
                           filterable clearable></el-cascader>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="所属项目" prop="projectId" label-width="120px">
              <el-select v-model="form.projectId"  placeholder="请选择所属项目" style="width: 220px"   disabled >
                <el-option
                  v-for="item in projectIdList"
                  :label="item.projectName"
                  :key="item.id"
                  :value="item.id"
                ></el-option>
              </el-select>
            </el-form-item>

          </el-col>
          <el-col :span="8">
            <el-form-item label="供应单位" prop="customerCode" label-width="120px">
              <el-select v-model="form.customerCode"  placeholder="请选择盘点人" style="width: 220px"   disabled  >
                <el-option
                  v-for="item in customerCodeList"
                  :label="item.customerCodeAndeName"
                  :key="item.customerCode"
                  :value="item.customerCode"
                ></el-option>
              </el-select>

            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="填报时间" prop="fillTime" label-width="120px">
              <el-date-picker clearable
                              v-model="form.fillTime"    disabled
                              style="width: 220px"
                              type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="请选择填报时间">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="财务审批日期" prop="auditTime" label-width="120px">
              <el-date-picker clearable
                              style="width: 220px"
                              v-model="form.auditTime"    disabled
                              type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="请选择财务审批日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="财务付款日期" prop="expenseTime" label-width="120px">
              <el-date-picker clearable
                              style="width: 220px"
                              v-model="form.expenseTime"     disabled
                              type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="请选择财务付款日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="费用摘要" prop="expenseAbstract" label-width="120px">
              <el-input v-model="form.expenseAbstract"  placeholder="请输入内容" style="width: 220px"   disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="支付类型" prop="payType" label-width="120px">
              <el-input v-model="form.payType" placeholder="请填写付款类型" style="width: 220px"   disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="费用金额" prop="expenseMoney" label-width="120px">
              <el-input v-model="form.expenseMoney" type="text" size="small"   disabled
                        oninput="value=value.replace(/[^\d.]/g, '').replace(/\.{2,}/g, '.').replace('.', '$#$').replace(/\./g, '').replace('$#$', '.').replace(/^(\-)*(\d+)\.(\d\d\d\d).*$/, '$1$2.$3').replace(/^\./g, '')"
                          style="width: 220px"
                          placeholder="请输入整数" required  />
            </el-form-item>
          </el-col>
          <el-col :span="8">

            <el-form-item label="备注" prop="remark" label-width="120px">
              <el-input v-model="form.remark"  placeholder="请输入内容" style="width: 220px"   disabled/>
            </el-form-item>

          </el-col>
        </el-row>
      </el-form>
<!--      <div slot="footer" class="dialog-footer">-->
<!--        <el-button type="primary" @click="submitForm">确 定</el-button>-->
<!--        <el-button @click="cancel">取 消</el-button>-->
<!--      </div>-->
    </el-dialog>
  </div>
</template>

<script>
import { listExpense, getExpense, delExpense, addExpense, updateExpense,listExpenseNoPass,updateExpenseStatusPass, updateExpenseStatusReject} from "@/api/system/financial/expense";
import { listDept } from '@/api/system/dept'
import { listUser } from '@/api/system/user'
import { listFinancialProject } from '@/api/system/financial/project'
import { listSubject3 } from '@/api/system/financial/subject'
import { listCustomer, listCustomer2 } from '@/api/system/customer'
export default {
  name: "ExpenseReview",
  dicts: ['tb_expense_status'],
  data() {
    return {
      currentDataId:null,
      //客户CODE List
      customerCodeList:[],
      //公司人员数组
      expenseUserIdList: [],
      // 部门表格树数据
      deptList: [],
      //科目表格树数据
      subjectIdList:[],
      //项目表格树数据
      projectIdList:[],
      addFlag:false,
      updateFlag: false,
      deleteFlag:false,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 财务费用数据表格数据
      expenseList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        subjectId: null,
        projectId: null,
        subjectName: null,
        projectName: null,
      },
      queryParamsStatus:{
        status:'0',
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        expenseUserId    : [
          { required: true, message: "请选择报销人", trigger: "blur" }
        ],
        deptId    : [
          { required: true, message: "请选择所属部门", trigger: "blur" }
        ],
        subjectId    : [
          { required: true, message: "请选择所属科目", trigger: "blur" }
        ],
        projectId  : [
          { required: true, message: "请选择所属项目", trigger: "blur" }
        ],
        customerCode  : [
          { required: true, message: "请选择供应单位", trigger: "blur" }
        ],
        fillTime    : [
          { required: true, message: "请选择填报时间", trigger: "blur" }
        ],
        auditTime    : [
          { required: true, message: "请选择财务审批时间", trigger: "blur" }
        ],
        expenseTime   : [
          { required: true, message: "请选择付款时间", trigger: "blur" }
        ],
        payType    : [
          { required: true, message: "请输入支付类型", trigger: "blur" }
        ],
        expenseMoney  : [
          { required: true, message: "请输入支付价格", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getCustomerCodeList();
    this.getSubjectIdList();
    this.getProjectIdList();
    this.getDeptList();
    this.getList();
    this.getUserList()
  },
  methods: {
    /** 批量通过操作按钮*/
    batchPass(row) {
      if(row.id != null){
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      if (ids.length != 0 ){
        this.$modal.confirm('是否确定通过？').then(function() {
          return updateExpenseStatusPass(ids);
        }).then(() => {
          this.getList();
          this.$modal.msgSuccess("状态修改成功");
        }).catch(() => {});
      }else {
        this.$modal.confirm('操作失败！请先选择数据');
      }

    },
    /** 批量驳回操作按钮*/
    batchRejection(row) {
      if(row.id != null){
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      if (ids.length != 0 ){
        this.$modal.confirm('是否确定驳回？').then(function() {
          return updateExpenseStatusReject(ids);
        }).then(() => {
          this.getList();
          this.$modal.msgSuccess("状态修改成功");
        }).catch(() => {});
      }else {
        this.$modal.confirm('操作失败！请先选择数据');
      }
    },
    /** 通过操作按钮*/
    batchPassOne() {
      if(this.form.id != null){
        var arr = [this.form.id]
      }
      const ids = arr || this.ids;
      this.$modal.confirm('是否确定修改本条费用状态？').then(function() {
        return updateExpenseStatusPass(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("状态修改成功");
        this.open = false;
        this.reset();
      }).catch(() => {});
    },

    /** 驳回操作按钮*/
    batchRejectionOne() {
      if(this.form.id != null){
        var arr = [this.form.id]
      }
      const ids = arr || this.ids;
      this.$modal.confirm('是否确定修改本条费用状态？').then(function() {
        return updateExpenseStatusReject(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("状态修改成功");
        this.open = false;
        this.reset();
      }).catch(() => {});

    },
    //查询客户code
    getCustomerCodeList(){
      listCustomer(this.queryParams).then(response => {
        this.customerCodeList = response.rows;
        if (this.customerCodeList != null) {
          this.customerCodeList = this.customerCodeList.map(item => ({
            customerCode: item.customerCode,
            customerName: item.customerName,
            customerCodeAndeName: item.customerCode + '(' + item.customerName + ')',
          }))
          this.total = response.total;
          this.loading = false;
        }
      });
    },
    //查询公司人员
    getUserList(){
      listUser(this.queryParamsStatus).then(response => {
        this.expenseUserIdList = response.rows;
         if (this.expenseUserIdList !=null){
           for (let i = 0; i < this.expenseUserIdList.length; i++) {
             this.expenseUserIdList[i].id =this.expenseUserIdList[i].id + '';
          }
        }
      });
    },
    /** 查询部门列表 */
    getDeptList() {
      this.loading = true;
      listDept(this.queryParamsStatus).then(response => {
        this.deptList = this.handleTree(response.data, "id");
        this.loading = false;
      });
    },

    /** 查询科目列表 */
    getSubjectIdList() {
      listSubject3(this.queryParamsStatus).then(response => {
        this.subjectIdList = this.handleTree(response.rows, "id");
      });
    },
    /** 查询运营项目管理列表 */
    getProjectIdList() {
      listFinancialProject(this.addDateRange(this.queryParams,this.dateRange)).then(response => {
        this.projectIdList = response.rows;
        if (this.projectIdList !=null){
          for (let i = 0; i < this.projectIdList.length; i++) {
            this.projectIdList[i].id =this.projectIdList[i].id + '';
          }
        }
      });
    },
    /** 查询财务费用数据列表 */
    getList() {
      this.loading = true;
      listExpenseNoPass(this.queryParams).then(response => {
        this.expenseList = response.rows;
        if (this.expenseList!=null){
          for (let i = 0; i < this.expenseList.length; i++) {
            let tempVal = parseFloat(this.expenseList[i].expenseMoney).toFixed(5);
            this.expenseList[i].expenseMoney =  tempVal.substring(0, tempVal.length - 1);
          }

        }

        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        expenseUserId: null,
        deptId: null,
        subjectId: null,
        projectId: null,
        customerCode: null,
        fillTime: null,
        auditTime: null,
        expenseTime: null,
        expenseAbstract: null,
        expenseMoney: null,
        payType: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.queryParams.projectName = null;
      this.queryParams.subjectName = null;
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.addFlag=true;
      this.updateFlag=false;
      this.deleteFlag=false;
      this.open = true;
      this.title = "添加财务费用数据";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.addFlag=false;
      this.updateFlag=false;
      this.deleteFlag=false;
      const id = row.id || this.ids
      this.currentDataId = id;
      getExpense(id).then(response => {
        this.form = response.data;
        // listCustomer2(this.form.customerCode).then(response =>{
        //   this.this.form.customerCode = response.data.customerCode +'(' + response.data.customerName +')';
        // });
        // if (this.form.customerCode!=null){
        //   if (this.customerCodeList!=null){
        //     for(var i=0;i<this.customerCodeList.length;i++){
        //       if(this.form.customerCode ==this.form.customerCodeList[i].customerCode ){
        //         this.form.customerCode = this.form.customerCodeList[i].customerCode + '(' +this.form.customerCodeList[i].customerName +')';
        //       }
        //     }
        //   }
        // }
        if (this.form.expenseStatus ==0){
          this.updateFlag=true;
          this.deleteFlag=true;
        }
        this.open = true;
        this.title = "财务费用数据详情";
      });

    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          this.form.expenseStatus = 0;
          if (this.form.id != null) {
            // //客户code处理
            // let index= null;
            // for(var i=0;i<this.form.customerCode.length;i++){
            //   if(this.form.customerCode[i] =='('){
            //     index=i;
            //   }
            // }
            // this.form.customerCode = this.form.customerCode.slice(0,index);

            //所属部门处理
            if (this.form.deptId!=null){
              let ttt = this.form.deptId+'';
              this.form.deptId = ttt;
            }
            let index1= null;
            for(var i=this.form.deptId.length;i>0;i--){
              if(this.form.deptId[i] ==','){
                index1=i+1;
                break;
              }
            }
            this.form.deptId = this.form.deptId.slice(index1,this.form.deptId.length);
            //所属科目处理
            if (this.form.subjectId!=null){
              let ttt1 = this.form.subjectId+'';
              this.form.subjectId = ttt1;
            }
            let index2= null;
            for(var i=this.form.subjectId.length;i>0;i--){
              if(this.form.subjectId[i] ==','){
                index2=i+1;
                break;
              }
            }
            this.form.subjectId = this.form.subjectId.slice(index2,this.form.subjectId.length);
            updateExpense(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            // //客户code处理
            // let index= null;
            // for(var i=0;i<this.form.customerCode.length;i++){
            //   if(this.form.customerCode[i] =='('){
            //     index=i;
            //   }
            // }
            // this.form.customerCode = this.form.customerCode.slice(0,index);

            //所属部门处理
            if (this.form.deptId!=null){
              let ttt = this.form.deptId+'';
              this.form.deptId = ttt;
            }
            let index1= null;
            for(var i=this.form.deptId.length;i>0;i--){
              if(this.form.deptId[i] ==','){
                index1=i+1;
                break;
              }
            }
            this.form.deptId = this.form.deptId.slice(index1,this.form.deptId.length);
            console.log('部门id='+this.form.deptId);

            //所属科目处理
            if (this.form.subjectId!=null){
              let ttt1 = this.form.subjectId+'';
              this.form.subjectId = ttt1;
            }
            let index2= null;
            for(var i=this.form.subjectId.length;i>0;i--){
              if(this.form.subjectId[i] ==','){
                index2=i+1;
                break;
              }
            }
            this.form.subjectId = this.form.subjectId.slice(index2,this.form.subjectId.length);
            addExpense(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除？').then(function() {
        return delExpense(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.open = false;
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('/system/financial/expense/export', {
        ...this.queryParams
      }, `expense_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
